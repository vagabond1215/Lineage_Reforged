"""Real IndexedDB owner acceptance in a disposable persistent Chromium profile."""
import argparse
import json
import os
import tempfile
import uuid
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


def call(page, method, *args):
    return page.evaluate(
        """async ([method, args]) => {
          try { return {value: await window.founderOwner[method](...args)}; }
          catch (error) { return {code: error.code, error: error.message, cause: error.cause?.message}; }
        }""",
        [method, args],
    )


def expect(page, method, *args):
    result = call(page, method, *args)
    assert "error" not in result, (method, result)
    return result.get("value")


def deny(page, code, method, *args):
    result = call(page, method, *args)
    assert result.get("code") == code, (method, result)


def open_owner(context, origin, name):
    page = context.new_page()
    page.goto(origin)
    page.wait_for_function("typeof window.worldOwnerReview === 'object'")
    page.evaluate("async name => { window.founderOwner = await worldOwnerReview.openWorldOwnerReview(name); }", name)
    return page


def create_world(page, account, suffix):
    revision = expect(page, "authenticate", account, True)
    created = expect(page, "create", {
        "expectedAccountRevision": revision,
        "creationIntentId": "world.create.founder." + suffix,
        "proposedWorldInstanceId": "world.instance.founder." + suffix,
        "displayName": "Starfall " + suffix,
    })
    world = created["world"]
    return {
        "worldInstanceId": world["worldInstanceId"],
        "expectedAccountGeneration": world["accountLifecycleGeneration"],
        "expectedWorldRevision": 0,
        "sourceFingerprint": world["binding"]["sourceFingerprint"],
        "projectionFingerprint": world["projectionFingerprint"],
    }


def change_row(page, name, family, key, patch=None):
    page.evaluate(
        """async ([name, family, key, patch]) => {
          const db = await new Promise((resolve, reject) => {
            const request = indexedDB.open(name);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
          });
          try {
            await new Promise((resolve, reject) => {
              const tx = db.transaction(family, 'readwrite');
              tx.oncomplete = resolve;
              tx.onabort = () => reject(tx.error);
              const store = tx.objectStore(family);
              if (!patch) store.delete(key);
              else {
                const get = store.get(key);
                get.onsuccess = () => store.put({...get.result, ...patch});
              }
            });
          } finally { db.close(); }
        }""",
        [name, family, key, patch],
    )


def schema_checks(context, origin, name):
    page = open_owner(context, origin, name)
    account = "founder-schema"
    scope = create_world(page, account, "schema")
    empty = expect(page, "readFounder", scope)
    assert empty["status"] == "empty" and empty["worldRevision"] == 0
    assert empty["clock"]["elapsedWorldSeconds"] == 0
    deny(page, "stale_head", "readFounder", {**scope, "expectedAccountGeneration": 2})
    deny(page, "stale_head", "readFounder", {**scope, "worldInstanceId": "world.instance.foreign"})
    archive = expect(page, "exportArchive")
    restore = open_owner(context, origin, name + "-schema-restore")
    expect(restore, "restoreArchive", archive)
    expect(restore, "authenticate", account, False)
    assert expect(restore, "readFounder", scope) == empty
    # Create the prior browser schema from the exact 16 pre-head archive families.
    legacy_name = name + "-legacy-v8"
    legacy = json.loads(archive)
    old_families = legacy["families"][:-1]
    page.evaluate("""([name, families]) => new Promise((resolve, reject) => {
      const request = indexedDB.open(name, 8);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => { request.result.close(); resolve(); };
      request.onupgradeneeded = () => {
        for (const {name, keyPath, rows} of families) {
          const store = request.result.createObjectStore(name, {keyPath});
          if (['artifacts', 'controls', 'slots', 'witnesses', 'descendantPublicationRecoveries'].includes(name))
            store.createIndex('byAccountCampaign', ['accountId', 'campaignId']);
          if (['worldsV8', 'worldCreationReceiptsV8', 'terminalLifecycleRecoveries'].includes(name))
            store.createIndex('byAccount', 'accountId');
          if (name === 'terminalLifecycleRecoveries')
            store.createIndex('bySourcePublication', ['accountId', 'campaignId', 'sourcePublicationId'], {unique: true});
          for (const row of rows) store.add(row);
        }
      };
    })""", [legacy_name, old_families])
    upgraded = open_owner(context, origin, legacy_name)
    expect(upgraded, "authenticate", account, False)
    assert expect(upgraded, "readFounder", scope) == empty
    assert json.loads(expect(upgraded, "exportArchive"))["families"][:-1] == old_families
    change_row(restore, name + "-schema-restore", "worldPlayableHeadsV9", [account, scope["worldInstanceId"]], {"version": 99})
    deny(restore, "unavailable", "readFounder", scope)
    change_row(restore, name + "-schema-restore", "worldPlayableHeadsV9", [account, scope["worldInstanceId"]])
    deny(restore, "invalid_record", "readFounder", scope)
    deny(restore, "invalid_record", "exportArchive")
    change_row(page, name, "worldCreationReceiptsV8", [account, "world.create.founder.schema"])
    deny(page, "invalid_record", "readFounder", scope)
    assert expect(page, "lifecycle", "delete")["status"] == "blocked"
    print("PASS P1 empty World, v8 upgrade, archive restore, wrong scope, incompatible or missing head, missing genesis receipt")


def founder_request(page, scope, label):
    return {**scope, "entryIntentId": "world.founder." + label,
            "opening": "ordinary-starfall-v1", "form": expect(page, "founderForm")}


def first_prepare(context, origin, name):
    page = open_owner(context, origin, name)
    scope = create_world(page, "founder-main", "main")
    request = founder_request(page, scope, "main")
    deny(page, "conflict", "commitFounder", request)
    deny(page, "conflict", "prepareFounder", {**request, "form": {
        **request["form"], "startingSettlementId": "settlement.harbormast_quay"}})
    deny(page, "invalid_record", "prepareFounder", {**request, "form": {
        **request["form"], "playerName": ""}})
    deny(page, "invalid_record", "prepareFounder", {**request, "opening": "alternate"})
    deny(page, "stale_head", "prepareFounder", {**request, "expectedWorldRevision": 1})
    before = expect(page, "exportArchive")
    expect(page, "armFounder", "abort", 1)
    deny(page, "aborted", "prepareFounder", request)
    assert json.loads(expect(page, "exportArchive"))["families"] == json.loads(before)["families"]
    prepared = expect(page, "prepareFounder", request)
    assert prepared["status"] == "prepared"
    normalized = {**request, "form": {**request["form"], "playerName": "  Starfall Founder "}}
    assert expect(page, "prepareFounder", normalized) == prepared
    deny(page, "conflict", "prepareFounder", {**request, "form": {
        **request["form"], "playerName": "Different name"}})
    assert expect(page, "readFounder", scope)["status"] == "pending"
    assert expect(page, "classicSlot", "slot-1")["status"] == "empty"
    print("PASS P2 legal Starfall candidate, preparation rollback, normalization and durable pending identity")
    return request, prepared


def campaign_checks(context, origin, name, request, prepared):
    page = open_owner(context, origin, name)
    other = open_owner(context, origin, name)
    expect(page, "authenticate", "founder-main", False)
    expect(other, "authenticate", "founder-main", False)
    assert expect(page, "prepareFounder", request) == prepared
    before = json.loads(expect(page, "exportArchive"))["families"]
    for fault, write, code in [("abort", 2, "aborted"), ("quota", 8, "quota")]:
        expect(page, "armFounder", fault, write)
        deny(page, code, "commitFounder", request)
        assert expect(page, "readFounder", request)["status"] == "pending"
        assert json.loads(expect(page, "exportArchive"))["families"] == before
    # Both tabs submit the same durable intent. Drop the first tab's result.
    page.evaluate("input => { window.submitted = founderOwner.commitFounder(input); }", request)
    accepted = expect(other, "commitFounder", request)
    assert page.evaluate("window.submitted.then(result => result.status)") == "ready"
    assert expect(other, "commitFounder", request) == accepted
    receipt = accepted["receipt"]
    snapshot = accepted["loaded"]["snapshot"]
    assert accepted["status"] == "ready" and accepted["worldRevision"] == 1
    assert accepted["clock"]["elapsedWorldSeconds"] == snapshot["capturedAtTick"] == 0
    assert receipt["characterId"] == prepared["characterId"] == snapshot["playerState"]["playerId"]
    assert receipt["campaignId"] == prepared["campaignId"] == snapshot["campaignIdentity"]["campaignId"]
    assert receipt["continuityId"] == snapshot["campaignIdentity"]["continuityId"]
    assert receipt["snapshotFormatId"] == snapshot["snapshotVersion"] == "lineage.save_snapshot.v3"
    assert receipt["accountId"] == "founder-main" and receipt["accountLifecycleGeneration"] == 1
    assert receipt["worldInstanceId"] == request["worldInstanceId"] and receipt["slotId"] == "slot-1"
    assert receipt["worldRevision"] == receipt["campaignRevision"] == 1
    assert snapshot["playerState"]["location"]["settlementId"] == "settlement.starfall_port"
    catalog = json.loads((Path(__file__).resolve().parents[3] /
                          "packages/content/base/player/starting_bundles.json").read_text(encoding="utf-8"))
    bundle = next(row for row in catalog["records"] if row["id"] == request["form"]["startingBundleId"])
    expected_items = Counter({item["itemId"]: item["quantity"] for item in bundle["fixedItems"]})
    player = snapshot["playerState"]
    actual_items = Counter(item["itemId"] for item in player["gear"]["instances"])
    for stack in [*player["inventory"]["overflow"],
                  *(stack for bag in player["inventory"]["bags"] for stack in bag["stacks"])]:
        actual_items[stack["itemId"]] += stack["quantity"]
    assert actual_items == expected_items
    control = accepted["loaded"]["sessionControl"]
    assert receipt["artifactId"] == control["loadedArtifactId"]
    assert receipt["publicationId"] == control["loadedPublicationId"]
    assert len(receipt["completedConsumerKinds"]) == 5
    assert expect(page, "classicSlot", "slot-1")["status"] == "descendant_unsupported"
    deny(page, "conflict", "classicHead", receipt["campaignId"], "slot-1")
    deny(page, "stale_head", "readFounder", {**request, "worldInstanceId": "world.instance.foreign"})

    archive = expect(page, "exportArchive")
    by_name = {family["name"]: family["rows"] for family in json.loads(archive)["families"]}
    for family in ["worldPlayableHeadsV9", "campaignAttemptsV6", "firstPublicationRecoveriesV6",
                   "artifacts", "controls", "slots", "currentSlotGenerations"]:
        assert len(by_name[family]) == 1, family
    profile = by_name["accounts"][0]["profile"]
    consumers = [row for row in profile["campaignPublicationReceipts"] if row["publicationId"] == receipt["publicationId"]]
    assert len(consumers) == 5
    assert [row["characterId"] for row in profile["history"]["runRecords"]] == [receipt["characterId"]]
    duplicate = page.evaluate(
        """async ([name, head]) => {
          const db = await new Promise((resolve, reject) => {
            const open = indexedDB.open(name);
            open.onsuccess = () => resolve(open.result);
            open.onerror = () => reject(open.error);
          });
          try {
            return await new Promise(resolve => {
              const tx = db.transaction('worldPlayableHeadsV9', 'readwrite');
              tx.oncomplete = () => resolve('unexpected commit');
              tx.onabort = () => resolve(tx.error?.name);
              tx.objectStore('worldPlayableHeadsV9').add({...head, worldInstanceId: 'world.instance.duplicate'});
            });
          } finally { db.close(); }
        }""",
        [name, by_name["worldPlayableHeadsV9"][0]],
    )
    assert duplicate == "ConstraintError"
    restore = open_owner(context, origin, name + "-published-restore")
    expect(restore, "restoreArchive", archive)
    expect(restore, "authenticate", "founder-main", False)
    assert expect(restore, "readFounder", request) == accepted
    change_row(restore, name + "-published-restore", "controls",
               ["founder-main", receipt["campaignId"]], {"value": {"headRevision": 2}})
    deny(restore, "invalid_record", "readFounder", request)
    deny(restore, "invalid_record", "exportArchive")
    restored_name = name + "-published-restore"
    change_row(restore, restored_name, "worldPlayableHeadsV9", ["founder-main", receipt["worldInstanceId"]])
    change_row(restore, restored_name, "worldsV8", ["founder-main", receipt["worldInstanceId"]])
    change_row(restore, restored_name, "worldCreationReceiptsV8", ["founder-main", receipt["creationIntentId"]])
    deny(restore, "invalid_record", "list")
    print("PASS P2 preparation restart, abort and late quota rollback, concurrent exact retry, native readback, Classic isolation and archive integrity")
    return receipt


def competing_scopes(context, origin, base):
    name = base + "-race"
    left = open_owner(context, origin, name)
    right = open_owner(context, origin, name)
    scope = create_world(left, "founder-race", "race")
    expect(right, "authenticate", "founder-race", False)
    first = founder_request(left, scope, "first")
    second = founder_request(right, scope, "second")
    left.evaluate("""input => { window.pending = founderOwner.prepareFounder(input)
      .then(value => ({value}), error => ({code: error.code})); }""", first)
    second_result = call(right, "prepareFounder", second)
    first_result = left.evaluate("window.pending")
    assert sorted(result.get("code", "prepared") for result in (first_result, second_result)) == ["conflict", "prepared"]
    winner = first if "value" in first_result else second
    loser = second if winner is first else first
    deny(right, "conflict", "commitFounder", loser)
    expect(right, "logout")
    deny(left, "stale_head", "commitFounder", winner)
    deny(right, "invalid_record", "commitFounder", winner)
    expect(right, "authenticate", "founder-race", False)
    assert expect(right, "changeRevision")["status"] == "ready"
    deny(right, "stale_head", "commitFounder", winner)
    assert expect(right, "lifecycle", "reset")["status"] == "ready"
    deny(right, "stale_head", "commitFounder", winner)
    expect(right, "authenticate", "founder-race", False)
    deny(right, "stale_head", "readFounder", scope)
    assert json.loads(expect(right, "exportArchive"))["families"][-1]["rows"] == []

    occupied = open_owner(context, origin, base + "-occupied")
    other_scope = create_world(occupied, "founder-occupied", "occupied")
    expect(occupied, "seedNativeHistory")
    other = founder_request(occupied, other_scope, "occupied")
    other["form"]["saveSlotId"] = "slot-2"
    deny(occupied, "conflict", "prepareFounder", other)
    expect(occupied, "authenticate", "founder-other", True)
    deny(occupied, "stale_head", "readFounder", other_scope)
    print("PASS P2 competing intents, cross-tab logout, stale account revision, reset and occupied destination")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    parser.add_argument("--schema-only", action="store_true")
    args = parser.parse_args()
    origin = urlsplit(args.origin)
    assert args.origin == os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")
    assert origin.scheme == "http" and origin.hostname == "127.0.0.1" and origin.port and not origin.path
    name = "a2b-review-founder-" + uuid.uuid4().hex
    with sync_playwright() as playwright, tempfile.TemporaryDirectory(prefix="lineage-founder-") as profile:
        chromium = playwright.chromium
        def reopen():
            return chromium.launch_persistent_context(profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"])

        context = reopen()
        try:
            schema_checks(context, args.origin, name + "-schema")
            if args.schema_only:
                return
            request, prepared = first_prepare(context, args.origin, name)
        finally:
            context.close()
        context = reopen()
        try:
            receipt = campaign_checks(context, args.origin, name, request, prepared)
            competing_scopes(context, args.origin, name)
        finally:
            context.close()
        context = reopen()
        try:
            page = open_owner(context, args.origin, name)
            expect(page, "authenticate", "founder-main", False)
            assert expect(page, "commitFounder", request)["receipt"] == receipt
            assert expect(page, "lifecycle", "delete")["status"] == "ready"
            assert json.loads(expect(page, "exportArchive"))["families"][-1]["rows"] == []
            print("PASS P2 fresh-process committed receipt recovery and coherent account deletion")
            print("Accepted disposable founder identity " + json.dumps(receipt, sort_keys=True))
        finally:
            context.close()


if __name__ == "__main__":
    main()

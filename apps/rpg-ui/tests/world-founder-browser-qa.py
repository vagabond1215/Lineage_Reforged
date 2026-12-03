"""Real IndexedDB owner acceptance in a disposable persistent Chromium profile."""
import argparse
import os
import tempfile
import uuid
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


def call(page, method, *args):
    return page.evaluate(
        """async ([method, args]) => {
          try { return {value: await window.founderOwner[method](...args)}; }
          catch (error) { return {code: error.code, error: error.message}; }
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
    change_row(restore, name + "-schema-restore", "worldPlayableHeadsV9", [account, scope["worldInstanceId"]], {"version": 2})
    deny(restore, "unavailable", "readFounder", scope)
    change_row(restore, name + "-schema-restore", "worldPlayableHeadsV9", [account, scope["worldInstanceId"]])
    deny(restore, "invalid_record", "readFounder", scope)
    deny(restore, "invalid_record", "exportArchive")
    change_row(page, name, "worldCreationReceiptsV8", [account, "world.create.founder.schema"])
    deny(page, "invalid_record", "readFounder", scope)
    assert expect(page, "lifecycle", "delete")["status"] == "blocked"
    print("PASS P1 empty World, archive restore, wrong scope, incompatible or missing head, missing genesis receipt")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    args = parser.parse_args()
    origin = urlsplit(args.origin)
    assert args.origin == os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")
    assert origin.scheme == "http" and origin.hostname == "127.0.0.1" and origin.port and not origin.path
    name = "a2b-review-founder-" + uuid.uuid4().hex
    with sync_playwright() as playwright, tempfile.TemporaryDirectory(prefix="lineage-founder-") as profile:
        chromium = playwright.chromium
        context = chromium.launch_persistent_context(profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"])
        try:
            schema_checks(context, args.origin, name)
        finally:
            context.close()


if __name__ == "__main__":
    main()

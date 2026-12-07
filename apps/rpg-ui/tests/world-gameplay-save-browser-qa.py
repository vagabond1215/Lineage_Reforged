"""Run the real World-linked Soundings journey and reopen the accepted campaign."""
import argparse
import json
import os
import re
import runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


entry = runpy.run_path(str(Path(__file__).with_name("world-founder-entry-browser-qa.py")))
contextual = entry["contextual"]
classic = runpy.run_path(str(Path(__file__).with_name("new-ui-mainline-browser-qa.py")))
button, snapshot, sign_in, library = (entry[key] for key in ("button", "snapshot", "sign_in", "library"))
ABORT_SAVE = """
const put = IDBObjectStore.prototype.put;
IDBObjectStore.prototype.put = function(value, ...args) {
  if (window.abortWorldSave && this.name === 'worldPlayableHeadsV9' && value?.version === 2) {
    window.abortWorldSave = false;
    this.transaction.abort();
    throw new DOMException('Synthetic World Save abort', 'AbortError');
  }
  return put.call(this, value, ...args);
};
"""


def reopen(page, origin, name, account="P4 Browser"):
    page.goto(origin, wait_until="domcontentloaded")
    sign_in(page, account)
    library(page)
    button(page, "Open World").click()
    expect(button(page, name)).to_be_visible(timeout=60000)


def continue_game(page, name):
    button(page, name).click()
    button(page, "Continue").click()
    expect(page.locator("[data-world-gameplay='true']")).to_be_visible(timeout=60000)


def check_gameplay_layout(page):
    for width in (320, 768, 1280):
        page.set_viewport_size({"width": width, "height": 800})
        entry["existing"]["width_check"](page)
        quests = button(page, "Quests")
        quests.focus()
        page.keyboard.press("Enter")
        expect(quests).to_be_focused()
        expect(button(page, "Accept quest")).to_have_count(0)
        button(page, "Visit the Harbormaster's Office").press("Enter")
        expect(page.get_by_role("heading", name="Current situation")).to_be_focused()
        button(page, contextual["CONTACT"]).press("Space")
        expect(page.get_by_role("heading", name="Harbor matters")).to_be_focused()
        page.keyboard.press("Tab")
        expect(button(page, contextual["OFFER"])).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.get_by_role("heading", name=contextual["OFFER"], exact=True)).to_be_focused()
        page.keyboard.press("Tab")
        expect(button(page, "Accept quest")).to_be_focused()
        expect(button(page, "Accept quest")).to_be_in_viewport()
        expect(button(page, "Save")).to_be_in_viewport()
        page.keyboard.press("Tab")
        assert page.evaluate("document.activeElement.closest('[data-world-gameplay]') !== null")
    print("PASS gameplay keyboard navigation and visible action/Save controls at 320, 768 and 1280 px")


def choose(page, tab, action):
    contextual["prepare_action"](page, tab, action)
    button(page, action).click()
    try:
        expect(button(page, "Save")).to_be_enabled(timeout=15000)
    except AssertionError as error:
        raise AssertionError(f"{action}: {page.get_by_role('alert').all_text_contents()}") from error


def save(page, revision):
    button(page, "Save").click()
    expect(page.get_by_text(f"World revision {revision} saved.", exact=True)).to_be_visible(timeout=60000)
    expect(button(page, "Save")).to_be_disabled()


def accepted(graph):
    head, = graph["worldPlayableHeadsV9"]
    assert head["version"] == 2 and head["status"] == "published"
    slot, = graph["slots"]
    control, = graph["controls"]
    envelope = json.loads(slot["raw"])
    campaign = json.loads(envelope["snapshot"])
    assert control["value"]["headRevision"] == envelope["headRevision"] == head["revision"]
    assert envelope["artifactId"] == head["progress"]["artifactId"]
    assert envelope["publicationId"] == head["progress"]["publicationId"]
    assert head["clock"]["elapsedWorldSeconds"] == campaign["clock"]["tick"] * 3600
    assert len(graph["descendantPublicationRecoveries"]) == head["revision"] - 1
    assert all(row["status"] == "consumers_completed" for row in graph["descendantPublicationRecoveries"])
    return head, campaign


def owner_retry(page, head):
    return page.evaluate("""async ([head, password]) => {
      const { openCleanEpochAccountStore } = await import('/src/game-shell/cleanEpochAccountStore.ts');
      const { CleanEpochAccountAdapter } = await import('/src/game-shell/cleanEpochAccountAdapter.ts');
      const store = await openCleanEpochAccountStore();
      try {
        const adapter = new CleanEpochAccountAdapter(store);
        const auth = await adapter.signIn({accountId: head.accountId, password, stayLoggedIn: false});
        if (auth.status !== 'ready') throw new Error(auth.message);
        const authorization = {adapter, session: auth.value.session};
        const scope = {worldInstanceId: head.worldInstanceId, expectedAccountGeneration: head.accountLifecycleGeneration,
          expectedWorldRevision: 0, sourceFingerprint: head.sourceFingerprint, projectionFingerprint: head.projectionFingerprint};
        const [worldRevision, characterId, artifactId, sourcePublicationId, accountRevision, kind, id] =
          JSON.parse(head.progress.inputFingerprint);
        const request = {publicationId: head.progress.publicationId, worldRevision, characterId, artifactId,
          sourcePublicationId, accountRevision, action: id === null ? {kind} : {kind, id}};
        const recovered = await store.saveWorldProgress(authorization, scope, request);
        if (recovered.receipt.artifactId !== head.progress.artifactId) throw new Error('Retry changed artifact identity.');
        const refused = async (scope, input) => {
          try { await store.saveWorldProgress(authorization, scope, input); return 'unexpected'; }
          catch (error) { return error.code; }
        };
        const conflict = await refused(scope, {...request, action: {kind: 'travel', id: 'location.ashen_reef'}});
        const crossWorld = await refused({...scope, worldInstanceId: 'world.instance.foreign'}, request);
        const archive = JSON.parse(await store.exportArchive());
        const worldFamily = archive.families.find(family => family.name === 'worldPlayableHeadsV9');
        return [conflict, crossWorld, worldFamily.rows[0].progress.artifactId];
      } catch (error) {
        throw new Error([error.message, error.cause?.message, error.cause?.cause?.message].filter(Boolean).join(' / '));
      } finally { store.close(); }
    }""", [head, entry["PASSWORD"]])


def archive_transfer(page, archive=None):
    return page.evaluate("""async archive => {
      const { openCleanEpochAccountStore } = await import('/src/game-shell/cleanEpochAccountStore.ts');
      const store = await openCleanEpochAccountStore();
      try {
        if (archive === null) return await store.exportArchive();
        await store.restoreArchive(archive);
      } finally { store.close(); }
    }""", archive)


def corrupt_descendant(page, database, head):
    page.evaluate("""async ([name, key]) => {
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open(name);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      try {
        await new Promise((resolve, reject) => {
          const tx = db.transaction('descendantPublicationRecoveries', 'readwrite');
          tx.oncomplete = resolve;
          tx.onabort = () => reject(tx.error);
          tx.objectStore('descendantPublicationRecoveries').delete(key);
        });
      } finally { db.close(); }
    }""", [database, [head["accountId"], head["intent"]["campaignId"], head["progress"]["publicationId"]]])


def check_restored_archive(launch, origin, name, archive, final, head):
    with TemporaryDirectory(prefix="lineage-p5-restore-") as profile:
        context = launch(profile)
        try:
            page = context.pages[0]
            page.goto(origin)
            expect(page.get_by_label("Display Name", exact=True)).to_be_visible(timeout=30000)
            archive_transfer(page, archive)
            reopen(page, origin, name)
            continue_game(page, name)
            assert snapshot(page) == final
            button(page, "Back to World Characters").click()
            button(page, "Sign Out").click()
            button(page, "Create Account").click()
            entry["register"](page, "P5 Other Account")
            library(page)
            expect(button(page, "Create New World")).to_be_enabled()
            expect(button(page, "Open World")).to_have_count(0)
            expect(page.get_by_text("P4 Soundings", exact=True)).to_have_count(0)
            graph = snapshot(page)
            assert len(graph["accounts"]) == 2
            assert final["accounts"][0] in graph["accounts"]
            assert {key: value for key, value in graph.items() if key != "accounts"} == {
                key: value for key, value in final.items() if key != "accounts"
            }
            database = entry["existing"]["DATABASE"]
            corrupt_descendant(page, database, head)
            broken = snapshot(page)
            assert len(broken["descendantPublicationRecoveries"]) == len(final["descendantPublicationRecoveries"]) - 1
            page.goto(origin, wait_until="domcontentloaded")
            sign_in(page, "P4 Browser")
            library(page)
            expect(page.get_by_role("heading", name="World inventory blocked")).to_be_visible(timeout=60000)
            expect(button(page, "Open World")).to_have_count(0)
            expect(button(page, "Create New World")).to_be_disabled()
            assert snapshot(page) == broken
            print("PASS progressed archive restore and exact Continue, second-account isolation, missing receipt blocks World admission")
        finally:
            context.close()


def check_classic(launch, origin):
    with TemporaryDirectory(prefix="lineage-p5-classic-") as profile:
        context = launch(profile)
        try:
            page = context.pages[0]
            page.goto(origin + "?classicUi=1")
            page.get_by_label("Display Name", exact=True).fill("P5 Classic")
            page.get_by_label("Password", exact=True).fill(entry["PASSWORD"])
            page.get_by_label("Confirm Password", exact=True).fill(entry["PASSWORD"])
            button(page, "Create Account").click()
            graph = classic["open_slot"](page)
            assert len(graph["artifacts"]) == len(graph["controls"]) == len(graph["slots"]) == 1
            assert all(not graph[family] for family in (*entry["existing"]["PAIR"], "worldPlayableHeadsV9"))
            print("PASS separate Classic profile creates an ordinary account-slot campaign without a World association")
        finally:
            context.close()


def run(chromium, origin):
    name = "Mara Soundinghand"

    def launch(profile):
        return chromium.launch_persistent_context(profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                                                  viewport={"width": 1280, "height": 800})

    check_classic(launch, origin)
    with TemporaryDirectory(prefix="lineage-p4-browser-") as profile:
        context = launch(profile)
        try:
            context.add_init_script(ABORT_SAVE)
            page = context.pages[0]
            genesis = entry["new_world"](page, origin, "P4 Browser", "P4 Soundings")
            page.set_viewport_size({"width": 320, "height": 800})
            entry["finalization"](page, "Mara", "Soundinghand")
            entry["existing"]["width_check"](page)
            initial, _ = entry["check_founder"](page, genesis, name)
            check_gameplay_layout(page)
            other = context.new_page()
            reopen(other, origin, name)
            continue_game(other, name)
            choose(other, "Home", "Accept quest")
            choose(page, "Home", "Accept quest")
            page.evaluate("window.abortWorldSave = true")
            button(page, "Save").click()
            expect(page.get_by_role("alert")).to_be_visible(timeout=60000)
            assert snapshot(page) == initial
            save(page, 2)
            quest_graph = snapshot(page)
            head, quest = accepted(quest_graph)
            assert owner_retry(page, head) == ["conflict", "stale_head", head["progress"]["artifactId"]]
            button(other, "Save").click()
            expect(other.get_by_role("alert")).to_contain_text(re.compile("changed|Reopen"), timeout=60000)
            assert snapshot(page) == quest_graph
            other.close()
            print("PASS normal New UI exact retry, conflicting retry, foreign World denial, abort rollback and stale second tab")

            choose(page, "World", "Travel to Ashen Reef")
            save(page, 3)
            coast = snapshot(page)
            _, reef = accepted(coast)
            assert reef["clock"]["tick"] > quest["clock"]["tick"]
            assert reef["playerState"]["location"]["siteLabel"] in {"Survey Anchorage", "Ashen Reef"}
            button(page, "Back to World Characters").click()
            expect(page.get_by_text("Ashen Reef", exact=True)).to_be_visible()
            continue_game(page, name)
            for shift_revision in range(4, 8):
                choose(page, "Home", "Advance Ashen Reef survey shift")
                save(page, shift_revision)
            choose(page, "World", "Travel to Starfall Port")
            save(page, 8)
            before_payment = snapshot(page)
            _, unpaid = accepted(before_payment)
            choose(page, "Home", "Submit Soundings — 5 gold")
            page.evaluate("window.abortWorldSave = true")
            button(page, "Save").click()
            expect(page.get_by_role("alert")).to_be_visible(timeout=60000)
            assert snapshot(page) == before_payment
            save(page, 9)
            final = snapshot(page)
            head, paid = accepted(final)
            assert paid["nativeSoundingsTurnIn"]
            starter = json.loads(json.loads(initial["slots"][0]["raw"])["snapshot"])["playerState"]["currency"]
            assert unpaid["playerState"]["currency"] == starter
            assert paid["playerState"]["currency"] == {**starter, "gold": starter["gold"] + 5}
            assert paid["playerState"]["location"]["settlementId"] == "settlement.starfall_port"
            assert paid["playerState"]["location"]["siteLabel"] not in {"Survey Anchorage", "Ashen Reef"}
            assert paid["clock"]["tick"] > reef["clock"]["tick"]
            assert {family: final[family] for family in entry["existing"]["PAIR"]} == genesis
            assert initial["worldPlayableHeadsV9"][0]["intent"] == head["intent"]
            assert len({row["consumerId"] for row in final["accounts"][0]["profile"]["campaignPublicationReceipts"]}) == 37
            assert owner_retry(page, head)[2] == head["progress"]["artifactId"]
            print(f"PASS full Soundings journey. World revision {head['revision']}, tick {paid['clock']['tick']}, one five-gold payment")
        finally:
            context.close()
        context = launch(profile)
        try:
            page = context.pages[0]
            reopen(page, origin, name)
            expect(page.get_by_text("Starfall Harbormaster's Office", exact=True)).to_be_visible()
            expect(page.get_by_text(f"Tick {paid['clock']['tick']}", exact=True)).to_be_visible()
            continue_game(page, name)
            button(page, "Quests").click()
            quest = next(quest for quest in paid["sessionState"]["questJournal"] if quest["id"] == "quest.ashen_reef_survey")
            assert quest["category"] == "completed"
            journal = page.get_by_role("region", name="Quests")
            expect(journal.get_by_text(f"Completed · {quest['statusLabel']}", exact=True)).to_be_visible()
            expect(button(page, "Submit Soundings — 5 gold")).to_have_count(0)
            expect(page.get_by_text("Soundings payment received: 5 gold.", exact=True)).to_be_visible()
            button(page, "Home").click()
            topics = contextual["show_topics"](page)
            expect(button(topics, contextual["REPORT"])).to_have_count(0)
            expect(button(topics, contextual["OFFER"])).to_have_count(0)
            expect(button(page, "Save")).to_be_disabled()
            assert snapshot(page) == final
            archive = archive_transfer(page)
            print("READBACK " + json.dumps({
                "world": head["worldInstanceId"], "character": head["intent"]["characterId"],
                "campaign": head["intent"]["campaignId"], "slot": head["intent"]["attempt"]["slotId"],
                "slotGeneration": head["intent"]["slotGenerationId"], "initialArtifact": initial["artifacts"][0]["artifactId"],
                "artifact": head["progress"]["artifactId"], "publication": head["progress"]["publicationId"],
                "source": head["sourceFingerprint"], "projection": head["projectionFingerprint"],
                "revision": head["revision"], "clock": head["clock"], "location": paid["playerState"]["location"]["siteLabel"],
                "quest": quest["statusLabel"], "walletBefore": starter, "walletAfter": paid["playerState"]["currency"],
                "descendantPublications": len(final["descendantPublicationRecoveries"]),
                "consumerReceipts": len(final["accounts"][0]["profile"]["campaignPublicationReceipts"]),
            }, sort_keys=True))
            print(f"PASS fresh-process authentication, World roster, Character selection and exact resumed artifact {head['progress']['artifactId']}")
        finally:
            context.close()
    check_restored_archive(launch, origin, name, archive, final, head)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    origin = parser.parse_args().origin
    endpoint = urlsplit(origin)
    assert origin == os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")
    assert endpoint.scheme == "http" and endpoint.hostname == "127.0.0.1" and endpoint.port
    assert not (endpoint.path or endpoint.query or endpoint.fragment)
    with sync_playwright() as playwright:
        run(playwright.chromium, origin)

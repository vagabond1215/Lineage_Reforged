"""Verify Clear Quay from the ordinary authenticated New UI on disposable loopback profiles."""
import argparse
import json
import os
import runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


game = runpy.run_path(str(Path(__file__).with_name("world-gameplay-save-browser-qa.py")))
entry, contextual = game["entry"], game["contextual"]
button, snapshot, accepted, choose, save = (
    game[key] for key in ("button", "snapshot", "accepted", "choose", "save")
)
ACCOUNT = "B3 Browser"
NAME = "Mara Quayhand"
CONTACT = contextual["CONTACT"]
WORK = contextual["WORK"]
COMPLETE = "Complete assigned work and report"
STARTER = {"gold": 16, "silver": 8, "copper": 0}
SAVE_PROBE = """async () => {
  const { CleanEpochAccountStore } = await import('/src/game-shell/cleanEpochAccountStore.ts');
  const { CampaignIndexedDbStore } = await import('/src/game-shell/campaignIndexedDbStore.ts');
  const probe = window.workSaveProbe = { calls: [], previews: [], loseNext: false, committed: false, lostReads: 0 };
  const preview = CleanEpochAccountStore.prototype.previewWorldProgress;
  CleanEpochAccountStore.prototype.previewWorldProgress = function(auth, scope, request) {
    probe.previews.push(structuredClone({scope, request}));
    return preview.call(this, auth, scope, request);
  };
  const save = CleanEpochAccountStore.prototype.saveWorldProgress;
  CleanEpochAccountStore.prototype.saveWorldProgress = function(auth, scope, request) {
    probe.calls.push(structuredClone({scope, request}));
    return save.call(this, auth, scope, request);
  };
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function(value, ...args) {
    if (probe.loseNext && this.name === 'worldPlayableHeadsV9' && value?.progress) {
      this.transaction.addEventListener('complete', () => { probe.committed = true; }, {once: true});
    }
    return put.call(this, value, ...args);
  };
  for (const [owner, key] of [[CleanEpochAccountStore, 'readWorldFounder'], [CampaignIndexedDbStore, 'read']]) {
    const read = owner.prototype[key];
    owner.prototype[key] = function(...args) {
      if (probe.loseNext && probe.committed) {
        probe.lostReads++;
        return Promise.reject(new Error('Injected post-commit readback loss'));
      }
      return read.apply(this, args);
    };
  }
}"""


def open_work(page):
    contextual["open_topic"](page, WORK)


def commit_work(page, verb, message):
    choose(page, "Home", verb)
    button(page, "Save").click()
    expect(page.get_by_text(message, exact=True)).to_be_visible(timeout=60000)
    expect(button(page, "Save")).to_be_disabled()
    return accepted(snapshot(page))


def check_context_and_discard(page, initial):
    button(page, "Home").click()
    expect(page.get_by_role("heading", name="A Clear Quay", exact=True)).to_have_count(0)
    button(page, "Quests").click()
    expect(button(page, "Accept assignment")).to_have_count(0)
    for width, height in ((1280, 850), (768, 980), (375, 667), (320, 700), (844, 390)):
        page.set_viewport_size({"width": width, "height": height})
        button(page, "Home").press("Enter")
        contact = button(page, CONTACT)
        contact.focus()
        expect(contact).to_be_focused()
        assert contact.evaluate("el => getComputedStyle(el).outlineStyle") != "none"
        page.keyboard.press("Space")
        expect(button(page, "End conversation")).to_have_attribute("aria-expanded", "true")
        expect(page.get_by_role("heading", name="Harbor matters")).to_be_focused()
        button(page, WORK).press("Enter")
        expect(page.get_by_role("heading", name=WORK, exact=True)).to_be_focused()
        expect(page.get_by_text("One ordinary hour · 9 Copper Pennies · One finite assignment")).to_be_visible()
        page.keyboard.press("Tab")
        expect(button(page, "Accept assignment")).to_be_focused()
        page.keyboard.press("Tab")
        expect(button(page, "Decline")).to_be_focused()
        expect(button(page, "Decline")).to_be_in_viewport()
        page.keyboard.press("Enter")
        expect(button(page, WORK)).to_be_focused()
        button(page, "End conversation").press("Enter")
        expect(contact).to_be_focused()
        entry["existing"]["width_check"](page)
    assert snapshot(page) == initial
    open_work(page)
    choose(page, "Home", "Accept assignment")
    expect(page.get_by_text("Acceptance prepared, not saved")).to_be_visible()
    expect(button(page, "Accept assignment")).to_be_disabled()
    assert snapshot(page) == initial
    button(page, "Quests").click()
    expect(button(page, "Accept assignment")).to_have_count(0)
    button(page, "View current surroundings").press("Enter")
    expect(page.get_by_role("heading", name="Current situation")).to_be_focused()
    page.once("dialog", lambda dialog: dialog.accept())
    button(page, "Back to World Characters").click()
    game["continue_game"](page, NAME)
    assert snapshot(page) == initial
    print("PASS contextual discovery, keyboard/focus at five viewport sizes, read-only decline, and discard", flush=True)


def pay_work(page, before_graph, inject_faults=False, stale=None):
    source_head, before = accepted(before_graph)
    open_work(page)
    button(page, COMPLETE).dblclick()
    expect(button(page, "Save")).to_be_enabled(timeout=15000)
    expect(button(page, COMPLETE)).to_be_disabled()
    expect(page.get_by_text("Work prepared, not saved")).to_be_visible()
    expect(page.get_by_text(f"Last confirmed World hour: {before['clock']['tick']}")).to_be_visible()
    coin = before["playerState"]["currency"]
    expect(page.get_by_text(f"Last confirmed wallet: {coin['gold']}g 8s 0c")).to_be_visible()
    expect(page.get_by_text(f"Projected wallet: {coin['gold']}g 8s 9c")).to_be_visible()
    expect(page.get_by_text("Projected elapsed work: 1 hour(s).")).to_be_visible()
    assert snapshot(page) == before_graph
    page.evaluate(SAVE_PROBE)
    if inject_faults:
        page.evaluate("window.abortWorldSave = true")
        button(page, "Save").click()
        expect(page.get_by_role("alert")).to_contain_text("Retry the same Save", timeout=60000)
        assert snapshot(page) == before_graph
        page.evaluate("window.workSaveProbe.loseNext = true")
        button(page, "Save").click()
        expect(page.get_by_role("alert")).to_contain_text("Injected post-commit readback loss", timeout=60000)
        assert page.evaluate("window.workSaveProbe.committed && window.workSaveProbe.lostReads > 0")
        expect(page.get_by_text("Save outcome not confirmed", exact=True)).to_be_visible()
        expect(page.get_by_text("Payment received:", exact=False)).to_have_count(0)
        expect(page.get_by_text(f"Last confirmed wallet: {coin['gold']}g 8s 0c")).to_be_visible()
        lost = snapshot(page)
        assert accepted(lost)[1]["nativeClearQuay"]["phase"] == "paid"
        page.evaluate("window.workSaveProbe.loseNext = false")
    button(page, "Save").click()
    expect(page.get_by_text("A Clear Quay completed and saved.", exact=False)).to_be_visible(timeout=60000)
    expect(button(page, "Save")).to_be_disabled()
    expect(button(page, COMPLETE)).to_have_count(0)
    final = snapshot(page)
    calls = page.evaluate("window.workSaveProbe.calls")
    assert len(calls) == (3 if inject_faults else 1) and all(call == calls[0] for call in calls)
    if inject_faults:
        assert final == lost
    if stale:
        button(stale, "Save").click()
        expect(stale.get_by_role("alert")).to_contain_text("Reopen the Character", timeout=60000)
        expect(button(stale, "Save")).to_be_disabled()
        assert snapshot(page) == final
        stale.once("dialog", lambda dialog: dialog.accept())
        button(stale, "Back to World Characters").click()
        game["continue_game"](stale, NAME)
        button(stale, "Home").click()
        expect(stale.get_by_text("Payment received: 9 Copper Pennies for 1 hour of work.")).to_be_visible()
    head, paid = accepted(final)
    work = paid["nativeClearQuay"]
    assert work["binding"] == before["nativeClearQuay"]["binding"]
    assert work["occurrenceId"] == before["nativeClearQuay"]["occurrenceId"]
    assert work["phase"] == "paid"
    assert work["result"]["source"]["artifactId"] == source_head["progress"]["artifactId"]
    assert work["result"]["requestPublicationId"] == head["progress"]["publicationId"] == calls[0]["request"]["publicationId"]
    assert paid["playerState"]["currency"] == {**coin, "copper": 9}
    assert paid["clock"]["tick"] == before["clock"]["tick"] + 1
    assert head["clock"]["elapsedWorldSeconds"] - source_head["clock"]["elapsedWorldSeconds"] == 3600
    assert paid["playerState"]["achievements"] == before["playerState"]["achievements"]
    assert len([row for row in paid["sessionState"]["questJournal"] if row["id"] == work["occurrenceId"]]) == 1
    return final


def soundings(page, origin, suspended):
    revision = accepted(snapshot(page))[0]["revision"]
    for offset, (tab, action) in enumerate([
        ("Home", "Accept quest"), ("World", "Travel to Ashen Reef"),
        *[("Home", "Advance Ashen Reef survey shift")] * 4,
        ("World", "Travel to Starfall Port"), ("Home", "Submit Soundings — 5 gold"),
    ], start=1):
        choose(page, tab, action)
        save(page, revision + offset)
        if offset in (1, 2, 7) and suspended:
            if offset == 2:
                game["reopen"](page, origin, NAME, ACCOUNT)
                game["continue_game"](page, NAME)
            button(page, "Home").click()
            expect(page.get_by_text("Assignment suspended while Soundings is active.")).to_be_visible()
            contextual["assert_work_unavailable"](page, report_available=offset == 7)
            assert accepted(snapshot(page))[1]["nativeClearQuay"] == suspended
    return snapshot(page)


def run(launch, origin, order):
    work_first = order == "work-first"
    with TemporaryDirectory(prefix=f"lineage-b3-{order}-") as profile:
        context = launch(profile)
        try:
            context.add_init_script(game["ABORT_SAVE"])
            page = context.pages[0]
            genesis = entry["new_world"](page, origin, ACCOUNT, "B3 Starfall")
            entry["finalization"](page, "Mara", "Quayhand")
            initial, _ = entry["check_founder"](page, genesis, NAME)
            founder = json.loads(json.loads(initial["slots"][0]["raw"])["snapshot"])
            assert founder["playerState"]["currency"] == STARTER
            if work_first:
                check_context_and_discard(page, initial)
            open_work(page)
            _, first = commit_work(page, "Accept assignment", "A Clear Quay acceptance saved.")
            occurrence = first["nativeClearQuay"]["occurrenceId"]
            assert first["clock"]["tick"] == 0 and first["playerState"]["currency"] == STARTER
            if work_first:
                _, withdrawn = commit_work(page, "Withdraw before work", "Withdrawal saved. No payment or work time.")
                assert withdrawn["nativeClearQuay"]["phase"] == "withdrawn"
                assert withdrawn["nativeClearQuay"]["occurrenceId"] == occurrence
                assert withdrawn["clock"]["tick"] == 0 and withdrawn["playerState"]["currency"] == STARTER
                open_work(page)
                _, reaccepted = commit_work(page, "Accept assignment", "A Clear Quay acceptance saved.")
                assert reaccepted["nativeClearQuay"]["occurrenceId"] == occurrence
                other = context.new_page()
                game["reopen"](other, origin, NAME, ACCOUNT)
                game["continue_game"](other, NAME)
                open_work(other)
                choose(other, "Home", COMPLETE)
                paid_graph = pay_work(page, snapshot(page), inject_faults=True, stale=other)
                other.close()
                paid = accepted(paid_graph)[1]
                final = soundings(page, origin, None)
                assert accepted(final)[1]["nativeClearQuay"] == paid["nativeClearQuay"]
            else:
                surveyed = soundings(page, origin, first["nativeClearQuay"])
                soundings_paid = accepted(surveyed)[1]
                assert soundings_paid["playerState"]["currency"] == {**STARTER, "gold": 21}
                final = pay_work(page, surveyed)
                assert accepted(final)[1]["nativeSoundingsTurnIn"] == soundings_paid["nativeSoundingsTurnIn"]
            head, complete = accepted(final)
            assert complete["playerState"]["currency"] == {"gold": 21, "silver": 8, "copper": 9}
            assert complete["nativeClearQuay"]["occurrenceId"] == occurrence
            assert initial["worldPlayableHeadsV9"][0]["intent"] == head["intent"]
            assert complete["nativeClearQuay"]["binding"]["slotId"] == head["intent"]["attempt"]["slotId"] == "slot-1"
            assert complete["nativeClearQuay"]["binding"]["slotGenerationId"] == head["intent"]["slotGenerationId"]
        finally:
            context.close()
        context = launch(profile)
        try:
            page = context.pages[0]
            game["reopen"](page, origin, NAME, ACCOUNT)
            game["continue_game"](page, NAME)
            button(page, "Home").click()
            expect(page.get_by_text("Payment received: 9 Copper Pennies for 1 hour of work.")).to_be_visible()
            expect(page.get_by_text("Last confirmed wallet: 21g 8s 9c")).to_be_visible()
            for action in (*contextual["WORK_ACTIONS"], contextual["WORK"]):
                expect(button(page, action)).to_have_count(0)
            expect(button(page, "Save")).to_be_disabled()
            assert snapshot(page) == final
            print("PASS " + json.dumps({"order": order, "revision": head["revision"], "wallet": complete["playerState"]["currency"],
                                      "occurrence": occurrence, "progress": head["progress"]["artifactId"]}), flush=True)
        finally:
            context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    parser.add_argument("--order", choices=("work-first", "soundings-first", "all"), default="all")
    args = parser.parse_args()
    endpoint = urlsplit(args.origin)
    assert args.origin == os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")
    assert endpoint.scheme == "http" and endpoint.hostname == "127.0.0.1" and endpoint.port
    assert not (endpoint.path or endpoint.query or endpoint.fragment)
    with sync_playwright() as playwright:
        def launch(profile):
            return playwright.chromium.launch_persistent_context(
                profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"], viewport={"width": 1280, "height": 850}
            )

        if args.order == "all":
            game["check_classic"](launch, args.origin)
        for order in ("work-first", "soundings-first") if args.order == "all" else (args.order,):
            run(launch, args.origin, order)

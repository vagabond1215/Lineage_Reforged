"""Independently exercise W1-B4 eligibility, discarded previews and lost acknowledgement."""
import argparse
import json
import os
from pathlib import Path
import re
import runpy
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


driver = runpy.run_path(str(Path(__file__).with_name("world-clear-quay-browser-qa.py")))
game = driver["game"]
entry, contextual = game["entry"], game["contextual"]
button, snapshot, accepted, save, open_work, commit_work = (
    driver[name] for name in ("button", "snapshot", "accepted", "save", "open_work", "commit_work")
)
ACCOUNT = "B4 Independent"
NAME = "Mara Quayward"
COMPLETE = driver["COMPLETE"]
CONTACT = driver["CONTACT"]
WITHDRAW = "Withdraw before work"
PAID = "Payment received: 9 Copper Pennies for 1 hour of work."


def reopen_character(page):
    game["continue_game"](page, NAME)


def choose(page, tab, action):
    contextual["prepare_action"](page, tab, action)
    button(page, action).click()
    expect(button(page, "Save")).to_be_enabled(timeout=60000)


def exit_preview(page, *expected_fragments):
    prompts = []

    def confirm(dialog):
        prompts.append(dialog.message)
        dialog.accept()

    page.once("dialog", confirm)
    button(page, "Back to World Characters").click()
    assert len(prompts) == 1 and all(fragment in prompts[0] for fragment in expected_fragments), prompts
    return prompts[0]


def check_confirmed_panels(page):
    for tab in ("Character", "Open Inventory", "Quests"):
        button(page, tab).click()
        # U1-B retains the explicitly projected result above each domain.
        # Keep the original negative assertions on the confirmed domain and header.
        domain = page.locator('.world-gameplay-panel > :not([aria-label="Action preview"])')
        expect(domain.get_by_text("Projected wallet:", exact=False)).to_have_count(0)
        expect(domain.get_by_text("21g 8s 9c", exact=False)).to_have_count(0)
        expect(page.locator("header")).not_to_contain_text("21g 8s 9c")
        expect(page.get_by_role("region", name="Action preview")).to_contain_text("Projected wallet:")
        expect(page.get_by_text(PAID, exact=True)).to_have_count(0)
        expect(button(page, COMPLETE)).to_have_count(0)
    expect(page.get_by_text("A Clear Quay · Accepted assignment.", exact=False)).to_be_visible()


def check_paid(page, graph):
    button(page, "Home").click()
    expect(page.get_by_text(PAID, exact=True)).to_be_visible()
    expect(page.get_by_text("Last confirmed wallet: 21g 8s 9c")).to_be_visible()
    for name in (*contextual["WORK_ACTIONS"], contextual["WORK"]):
        expect(button(page, name)).to_have_count(0)
    expect(button(page, "Save")).to_be_disabled()
    assert snapshot(page) == graph


def play(context, origin):
    context.add_init_script(game["ABORT_SAVE"])
    page = context.pages[0]
    genesis = entry["new_world"](page, origin, ACCOUNT, "B4 Starfall")
    entry["finalization"](page, "Mara", "Quayward")
    initial, _ = entry["check_founder"](page, genesis, NAME)
    founder = json.loads(json.loads(initial["slots"][0]["raw"])["snapshot"])
    assert "nativeClearQuay" not in founder and founder["playerState"]["currency"] == driver["STARTER"]
    steps = [
        ("Home", "Accept quest"), ("World", "Travel to Ashen Reef"),
        *[("Home", "Advance Ashen Reef survey shift")] * 4,
        ("World", "Travel to Starfall Port"), ("Home", "Submit Soundings — 5 gold"),
    ]
    for index, (tab, action) in enumerate(steps, start=2):
        choose(page, tab, action)
        save(page, index)
        _, current = accepted(snapshot(page))
        assert "nativeClearQuay" not in current
        if index in (2, 3, 8):
            contextual["assert_work_unavailable"](page, report_available=index == 8)
            print(f"PASS no W1 record or offer while Soundings is active at World revision {index}", flush=True)

    soundings_graph = snapshot(page)
    _, soundings = accepted(soundings_graph)
    first_soundings = soundings["nativeSoundingsTurnIn"]
    assert soundings["playerState"]["currency"] == {"gold": 21, "silver": 8, "copper": 0}
    button(page, "Home").click()
    assert soundings["playerState"]["location"]["siteLabel"] == "Starfall Harbormaster's Office"
    expect(page.get_by_role("heading", name="Harbormaster's Office", exact=True)).to_be_visible()
    expect(page.get_by_role("heading", name="A Clear Quay", exact=True)).to_have_count(0)
    if button(page, "End conversation").count():
        button(page, "End conversation").click()
    for width, height in ((1280, 850), (768, 980), (375, 667), (320, 700), (844, 390)):
        page.set_viewport_size({"width": width, "height": height})
        contact = button(page, CONTACT)
        contact.focus()
        expect(contact).to_be_focused()
        page.keyboard.press("Space")
        expect(page.get_by_role("heading", name="Harbor matters")).to_be_focused()
        page.keyboard.press("Tab")
        expect(button(page, contextual["WORK"])).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.get_by_role("heading", name=contextual["WORK"], exact=True)).to_be_focused()
        page.keyboard.press("Tab")
        expect(button(page, "Accept assignment")).to_be_focused()
        expect(button(page, "Accept assignment")).to_be_in_viewport()
        page.keyboard.press("Tab")
        expect(button(page, "Decline")).to_be_focused()
        expect(button(page, "Decline")).to_be_in_viewport()
        if os.environ.get("W1B4_SCREENSHOTS") and width in (1280, 375):
            page.screenshot(path=str(Path(os.environ["W1B4_SCREENSHOTS"]) / f"offer-{width}.png"))
        page.keyboard.press("Enter")
        expect(button(page, contextual["WORK"])).to_be_focused()
        button(page, "End conversation").press("Enter")
        expect(contact).to_be_focused()
    assert snapshot(page) == soundings_graph
    page.set_viewport_size({"width": 1280, "height": 850})
    open_work(page)
    head, work = commit_work(page, "Accept assignment", "A Clear Quay acceptance saved.")
    assert work["clock"] == soundings["clock"] and work["playerState"]["currency"] == soundings["playerState"]["currency"]
    assert work["nativeSoundingsTurnIn"] == first_soundings
    before = snapshot(page)
    print(f"PASS Soundings completed before the first W1 discovery and acceptance at revision {head['revision']}", flush=True)

    for action, status in (
        (WITHDRAW, "Withdrawal prepared, not saved"),
        (COMPLETE, "Work prepared, not saved"),
    ):
        open_work(page)
        choose(page, "Home", action)
        expect(page.get_by_text(status, exact=True)).to_be_visible()
        check_confirmed_panels(page)
        assert snapshot(page) == before
        exit_preview(page, "discard the unsaved action")
        reopen_character(page)
        assert snapshot(page) == before
        print(f"PASS discarded one {action!r} preview with the accepted graph unchanged", flush=True)

    stale = context.new_page()
    game["reopen"](stale, origin, NAME, ACCOUNT)
    reopen_character(stale)
    open_work(stale)
    expect(button(stale, COMPLETE)).to_be_enabled()
    expect(button(stale, "Save")).to_be_disabled()

    open_work(page)
    choose(page, "Home", COMPLETE)
    page.evaluate(driver["SAVE_PROBE"])
    page.evaluate("window.abortWorldSave = true")
    button(page, "Save").click()
    expect(page.get_by_role("alert")).to_contain_text("Retry the same Save", timeout=60000)
    check_confirmed_panels(page)
    assert snapshot(page) == before
    wording = exit_preview(page, "outcome is not confirmed", "verify the retained result")
    assert "discard" not in wording.lower()
    reopen_character(page)
    assert snapshot(page) == before
    print("PASS late abort, original caller exit and authenticated reopen kept accepted work and prior balances", flush=True)

    open_work(page)
    choose(page, "Home", COMPLETE)
    page.evaluate("window.workSaveProbe.loseNext = true")
    button(page, "Save").click()
    expect(page.get_by_role("alert")).to_contain_text("Injected post-commit readback loss", timeout=60000)
    expect(page.get_by_text("Save outcome not confirmed", exact=True)).to_be_visible()
    check_confirmed_panels(page)
    final = snapshot(page)
    paid_head, paid = accepted(final)
    assert paid_head["revision"] == head["revision"] + 1
    assert paid_head["intent"] == initial["worldPlayableHeadsV9"][0]["intent"]
    binding = paid["nativeClearQuay"]["binding"]
    assert binding == work["nativeClearQuay"]["binding"]
    assert binding["slotId"] == paid_head["intent"]["attempt"]["slotId"] == "slot-1"
    assert binding["slotGenerationId"] == paid_head["intent"]["slotGenerationId"]
    assert paid["nativeClearQuay"]["occurrenceId"] == work["nativeClearQuay"]["occurrenceId"]
    assert paid["nativeClearQuay"]["result"]["source"]["artifactId"] == head["progress"]["artifactId"]
    assert paid["nativeClearQuay"]["result"]["requestPublicationId"] == paid_head["progress"]["publicationId"]
    assert paid["playerState"]["currency"] == {"gold": 21, "silver": 8, "copper": 9}
    assert paid["clock"]["tick"] - work["clock"]["tick"] == 1
    assert paid_head["clock"]["elapsedWorldSeconds"] - head["clock"]["elapsedWorldSeconds"] == 3600
    assert paid["nativeSoundingsTurnIn"] == first_soundings
    for field in ("achievements", "progression", "standing", "reputation", "inventory", "gear"):
        assert paid["playerState"][field] == work["playerState"][field], field
    before_profile = before["accounts"][0]["profile"]
    paid_profile = final["accounts"][0]["profile"]
    for field in ("achievements", "legacy"):
        assert paid_profile[field] == before_profile[field], field
    consumers = [
        receipt for receipt in paid_profile["campaignPublicationReceipts"]
        if receipt["publicationId"] == paid_head["progress"]["publicationId"]
    ]
    assert sorted(receipt["kind"] for receipt in consumers) == [
        "account_achievements", "active_history", "last_played", "legacy_rewards",
    ]
    assert all(receipt["status"] == "applied" for receipt in consumers)
    assert sum(row["id"] == paid["nativeClearQuay"]["occurrenceId"] for row in paid["sessionState"]["questJournal"]) == 1
    assert page.evaluate("window.workSaveProbe.committed && window.workSaveProbe.lostReads > 0")
    wording = exit_preview(page, "outcome is not confirmed", "verify the retained result")
    assert "discard" not in wording.lower()
    assert page.evaluate("window.workSaveProbe.calls.length") == 2
    game["reopen"](page, origin, NAME, ACCOUNT)
    reopen_character(page)
    check_paid(page, final)
    print("PASS committed lost acknowledgement, original caller exit without retry and normal reopen paid exactly once", flush=True)

    button(stale, COMPLETE).click()
    expect(stale.get_by_role("alert")).to_be_visible(timeout=60000)
    refusal = stale.get_by_role("alert").inner_text()
    assert any(word in refusal.lower() for word in ("changed", "stale", "reopen")), refusal
    expect(button(stale, "Save")).to_be_disabled()
    expect(stale.get_by_text("Work prepared, not saved", exact=True)).to_have_count(0)
    assert snapshot(stale) == final
    game["reopen"](stale, origin, NAME, ACCOUNT)
    reopen_character(stale)
    check_paid(stale, final)
    stale.close()
    print(f"PASS stale before staging refused without write or staged Save: {refusal!r}", flush=True)

    archive = game["archive_transfer"](page)
    evidence = {
        "revision": paid_head["revision"],
        "artifact": paid_head["progress"]["artifactId"],
        "slot": binding["slotId"],
        "slotGeneration": binding["slotGenerationId"],
        "occurrence": paid["nativeClearQuay"]["occurrenceId"],
        "payment": paid["nativeClearQuay"]["result"]["requestPublicationId"],
        "wallet": paid["playerState"]["currency"],
    }
    print("PASS raw payment graph " + json.dumps(evidence), flush=True)
    return final, archive


def restore(chromium, origin, final, archive):
    with TemporaryDirectory(prefix="lineage-b4-restore-") as profile:
        with launch(chromium, profile) as context:
            page = context.pages[0]
            page.goto(origin, wait_until="domcontentloaded")
            page.locator("summary").filter(has_text="Restore epoch backup").click()
            page.get_by_label("Choose epoch backup file").set_input_files({
                "name": "disposable-b4-epoch.json", "mimeType": "application/json", "buffer": archive.encode(),
            })
            restored_account = page.get_by_role("option", name=re.compile(r"^" + re.escape(ACCOUNT) + r"\b"))
            expect(restored_account).to_have_count(1, timeout=60000)
            game["reopen"](page, origin, NAME, ACCOUNT)
            reopen_character(page)
            check_paid(page, final)
        with launch(chromium, profile) as context:
            page = context.pages[0]
            game["reopen"](page, origin, NAME, ACCOUNT)
            reopen_character(page)
            check_paid(page, final)
    print("PASS account-access archive restore, ordinary sign-in/Continue, payment render and cold restored readback", flush=True)


def launch(chromium, profile):
    return chromium.launch_persistent_context(
        profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"], viewport={"width": 1280, "height": 850},
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    args = parser.parse_args()
    endpoint = urlsplit(args.origin)
    assert args.origin == os.environ["LINEAGE_TASK_OWNED_ORIGIN"]
    assert endpoint.scheme == "http" and endpoint.hostname == "127.0.0.1" and endpoint.port
    assert not (endpoint.path or endpoint.query or endpoint.fragment or endpoint.username or endpoint.password)
    with sync_playwright() as playwright:
        with TemporaryDirectory(prefix="lineage-b4-ordinary-") as profile:
            with launch(playwright.chromium, profile) as context:
                final, archive = play(context, args.origin)
        restore(playwright.chromium, args.origin, final, archive)

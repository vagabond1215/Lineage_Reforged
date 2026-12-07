"""Verify ordinary World Home and every admitted action's confirmed and projected views."""
import argparse
import json
import os
from pathlib import Path
import re
import runpy
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


character = runpy.run_path(str(Path(__file__).with_name("world-character-inspection-assertions.py")))


b4 = runpy.run_path(str(Path(__file__).with_name("world-clear-quay-b4-browser-qa.py")))
game, driver, entry = (b4[key] for key in ("game", "driver", "entry"))
button, snapshot, accepted = (driver[key] for key in ("button", "snapshot", "accepted"))
ACCOUNT, NAME = b4["ACCOUNT"], b4["NAME"]
contextual = game["contextual"]
CONTACT, COMPLETE, WORK = (driver[key] for key in ("CONTACT", "COMPLETE", "WORK"))
OFFER, REPORT, SURVEY, SUBMIT = (contextual[key] for key in ("OFFER", "REPORT", "SURVEY", "SUBMIT"))
MUTATION = re.compile(r"^(?:Accept quest|Accept assignment|Withdraw before work|Complete assigned work and report|"
                      r"Travel to .+|Board passenger passage to .+|Advance Ashen Reef survey shift|Submit Soundings.*|"
                      r"Unequip|Equip .+|Use .+|Quick Save|Retire Character|Explore nearby|Enter nearby encounter|Advance combat)$")
QUEST = "quest.ashen_reef_survey"
PORT_OFFICE = "Starfall Harbormaster's Office"
VIEWS = ((1280, 850), (768, 980), (375, 667), (320, 700), (844, 390), (640, 425))
LABEL = {
    "clear_quay": "Work prepared, not saved",
    "quest": "Soundings acceptance prepared, not saved",
    "travel": "Travel prepared, not saved",
    "survey": "Survey shift prepared, not saved",
    "turn_in": "Soundings report prepared, not saved",
}


def check_home(page, location="Starfall Port"):
    expect(button(page, "Home")).to_have_attribute("aria-current", "page")
    expect(page.get_by_role("heading", name="Current situation", exact=True)).to_be_in_viewport()
    expect(page.get_by_role("region", name="Current situation")).to_contain_text(location)
    character["shell_navigation"](page)


def check_header(page, campaign, location):
    header = page.locator("[data-world-gameplay] header")
    player, clock = campaign["playerState"], campaign["clock"]
    wallet = player["currency"]
    expect(header).to_contain_text(player["coreData"]["playerName"])
    expect(header).to_contain_text(f"{location} · Day {clock['day']} · {clock['season']} · World hour {clock['tick']}")
    expect(header).to_contain_text(f"Wallet {wallet['gold']}g {wallet['silver']}s {wallet['copper']}c")
    for label, key in (("HP", "hp"), ("MP", "mp"), ("ST", "stamina")):
        res = player["resources"][key]
        expect(header.get_by_label("Character resources")).to_contain_text(f"{label} {res['current']}/{res['max']}")
    expect(button(page, "Save")).to_have_count(1)
    expect(button(page, "Save")).to_be_in_viewport()


def reopen(page, origin, location="Starfall Port"):
    game["reopen"](page, origin, NAME, ACCOUNT)
    b4["reopen_character"](page)
    check_home(page, location)


def width_matrix(page, origin, initial):
    old_palette = None
    for theme in ("dark", "light"):
        page.evaluate("(theme) => localStorage.setItem('cataclysm-rpg.theme-mode', theme)", theme)
        reopen(page, origin)
        expect(page.locator("html")).to_have_attribute("data-theme", theme)
        palette = page.locator("header").evaluate("(el) => getComputedStyle(el).backgroundImage")
        assert palette != 'none' and palette != old_palette
        old_palette = palette
        for width, height in VIEWS:
            page.set_viewport_size({"width": width, "height": height})
            expect(button(page, "Save")).to_be_in_viewport()
            expect(button(page, "Back to World Characters")).to_be_in_viewport()
            for label in ("Character", "Open Inventory", "World", "Quests"):
                expect(button(page, label)).to_be_in_viewport()
            assert page.evaluate("""() => {
                const pane = document.querySelector('.world-gameplay-panel');
                return document.documentElement.scrollWidth <= innerWidth &&
                  pane.scrollWidth <= pane.clientWidth && pane.clientHeight > 120;
            }""")
            button(page, "World").press("Enter")
            expect(page.get_by_role("heading", name="World", exact=True)).to_be_visible()
            expect(button(page, CONTACT)).to_have_count(0)
            button(page, "Home").press("Space")
            check_home(page)
            expect(page.get_by_role("heading", name="Current situation")).to_be_focused()
            expect(button(page, "Accept quest")).to_have_count(0)
            contact = button(page, CONTACT)
            contact.focus()
            assert contact.evaluate("el => getComputedStyle(el).outlineStyle") != "none"
            page.keyboard.press("Space")
            expect(page.get_by_role("heading", name="Harbor matters")).to_be_focused()
            page.keyboard.press("Tab")
            expect(button(page, OFFER)).to_be_focused()
            page.keyboard.press("Enter")
            offer = page.get_by_role("region", name="Soundings details")
            expect(offer.get_by_role("heading", name=OFFER)).to_be_focused()
            expect(offer).to_contain_text("5 gold on accepted submission")
            expect(offer.get_by_role("listitem")).to_have_count(4)
            page.keyboard.press("Tab")
            expect(button(page, "Accept quest")).to_be_focused()
            expect(button(page, "Accept quest")).to_be_in_viewport()
            page.keyboard.press("Tab")
            expect(button(page, "Decline")).to_be_in_viewport()
            expect(button(page, "Decline")).to_be_focused()
            if os.environ.get("U1C_SCREENSHOTS"):
                page.screenshot(path=str(Path(os.environ["U1C_SCREENSHOTS"]) / f"{theme}-{width}x{height}.png"))
            page.keyboard.press("Enter")
            expect(button(page, OFFER)).to_be_focused()
            page.keyboard.press("Tab")
            expect(button(page, WORK)).to_be_focused()
            page.keyboard.press("Space")
            expect(page.get_by_role("heading", name=WORK, exact=True)).to_be_focused()
            work = page.get_by_role("region", name="Harbor work")
            for term in ("three assigned debris groups", "Leave the loose board in place and report it",
                         "Return the borrowed broom and basket", "One ordinary hour · 9 Copper Pennies · One finite assignment",
                         "Assignment not accepted."):
                expect(work).to_contain_text(term)
            expect(work.get_by_role("button")).to_have_text(["Accept assignment", "Decline"])
            if os.environ.get("U1C_SCREENSHOTS") and width in (320, 844):
                button(work, "Accept assignment").scroll_into_view_if_needed()
                page.screenshot(path=str(Path(os.environ["U1C_SCREENSHOTS"]) / f"work-{theme}-{width}x{height}.png"))
            page.keyboard.press("Tab")
            expect(button(page, "Accept assignment")).to_be_focused()
            page.keyboard.press("Tab")
            expect(button(page, "Decline")).to_be_focused()
            expect(button(page, "Decline")).to_be_in_viewport()
            page.keyboard.press("Enter")
            expect(button(page, WORK)).to_be_focused()
            button(page, "End conversation").press("Enter")
            expect(contact).to_be_focused()
            button(page, "Character").click()
            character["section"](page, "Overview")
            button(page, "Home").click()
        assert snapshot(page) == initial
    page.set_viewport_size({"width": 1280, "height": 850})
    print("PASS Home, compact header, three destinations and Inventory shortcut at six CSS viewport sizes in dark and light; keyboard/read-only graph unchanged")


def stage(page, kind, tab, action):
    assert kind in LABEL
    b4["choose"](page, tab, action)


def no_enabled_mutation(page):
    pane = page.locator(".world-gameplay-panel")
    enabled = pane.get_by_role("button", name=MUTATION).evaluate_all(
        "buttons => buttons.filter(button => !button.matches(':disabled')).map(button => button.textContent.trim())"
    )
    assert not enabled, enabled


def journal_link(page, label, heading, graph):
    button(page, "Quests").click()
    journal = page.get_by_role("region", name="Quests")
    expect(journal.get_by_role("button", name=MUTATION)).to_have_count(0)
    button(journal, label).press("Enter")
    expect(page.get_by_role("heading", name=heading, exact=True)).to_be_focused()
    expect(button(page, "Accept quest")).to_have_count(0)
    expect(button(page, SUBMIT)).to_have_count(0)
    assert snapshot(page) == graph


def inspect_preview(page, kind, campaign, location, projected_text, status=None):
    preview = page.get_by_role("region", name="Action preview")
    request = page.evaluate("window.workSaveProbe.previews.at(-1)")
    preview_count = page.evaluate("window.workSaveProbe.previews.length")
    for pane in ("Home", "World", "Character", "Quests"):
        button(page, pane).click()
        expect(preview.get_by_role("heading", name=status or LABEL[kind], exact=True)).to_be_visible()
        expect(preview).to_contain_text(projected_text)
        check_header(page, campaign, location)
        no_enabled_mutation(page)

        if pane == "Home":
            home = page.get_by_role("region", name="Current situation")
            if location == "Ashen Reef":
                expect(home.get_by_role("article", name="Harbormaster's Office")).to_have_count(0)
                expect(home.get_by_role("heading", name="Survey Anchorage")).to_be_visible()
            elif home.get_by_role("article", name="Harbormaster's Office").count():
                topics = contextual["show_topics"](page)
                names = topics.get_by_role("button").all_text_contents()
                for topic, action in ((OFFER, "Accept quest"), (REPORT, SUBMIT),
                                      (WORK, COMPLETE if campaign.get("nativeClearQuay", {}).get("phase") == "accepted"
                                       else "Accept assignment")):
                    if topic not in (name.strip() for name in names):
                        continue
                    button(topics, topic).click()
                    expect(button(page, action)).to_be_disabled()
                    no_enabled_mutation(page)
                    button(page, "Back to topics").click()
                    expect(button(topics, topic)).to_be_focused()

        if pane == "World" and kind == "travel":
            world = page.get_by_role("region", name="World")
            expect(world).to_contain_text(f"Current location: {location}")
            expect(world.get_by_text(projected_text)).to_have_count(0)
            direct_routes = world.get_by_role("button", name=MUTATION)
            assert direct_routes.count() > 0
            for route in direct_routes.all():
                expect(route).to_be_disabled()
        if pane == "Character":
            # Re-enter from the direct shortcut to check both routes in the shared assertion.
            button(page, "Open Inventory").click()

            def check_character_preview():
                expect(preview.get_by_role("heading", name=status or LABEL[kind], exact=True)).to_be_visible()
                expect(preview).to_contain_text(projected_text)
                check_header(page, campaign, location)
                no_enabled_mutation(page)

            character["browse_character"](page, campaign["playerState"], check_character_preview)
        if pane == "Quests":
            journal = page.get_by_role("region", name="Quests")
            expect(journal.get_by_role("button", name=MUTATION)).to_have_count(0)
            if kind in ("quest", "turn_in"):
                row = next(row for row in campaign["sessionState"]["questJournal"] if row["id"] == QUEST)
                category = {"contracts": "Known offer", "active": "Active", "completed": "Completed", "failed": "Failed"}
                expect(journal.get_by_text(f"{category[row['category']]} · {row['statusLabel']}", exact=True)).to_be_visible()
    expect(page.locator("header")).not_to_contain_text(projected_text)
    button(page, "Home").click()
    if kind == "clear_quay":
        driver["open_work"](page)
        if campaign.get("nativeClearQuay", {}).get("phase") == "accepted":
            expect(page.get_by_role("region", name="Harbor work")).to_contain_text("Accepted assignment.")
            expect(button(page, COMPLETE)).to_be_disabled()
        expect(page.get_by_text("Payment received:", exact=False)).to_have_count(0)
    assert page.evaluate("window.workSaveProbe.previews.length") == preview_count
    assert page.evaluate("window.workSaveProbe.previews.at(-1)") == request


def exercise(page, context, origin, kind, tab, action, location, projected_text):
    before = snapshot(page)
    old_head, committed = accepted(before)
    preview_count = page.evaluate("window.workSaveProbe.previews.length")
    stage(page, kind, tab, action)
    assert page.evaluate("window.workSaveProbe.previews.length") == preview_count + 1
    inspect_preview(page, kind, committed, location, projected_text)
    if kind == "travel":
        for width, height in VIEWS:
            page.set_viewport_size({"width": width, "height": height})
            check_header(page, committed, location)
            expect(page.get_by_role("region", name="Action preview")).to_contain_text(projected_text)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.set_viewport_size({"width": 1280, "height": 850})
    assert snapshot(page) == before
    b4["exit_preview"](page, "discard the unsaved action")
    b4["reopen_character"](page)
    check_home(page, location)
    assert snapshot(page) == before

    # A second real caller holds the same source head and stages independently.
    stale = context.new_page()
    try:
        reopen(stale, origin, location)
        if kind != "travel":
            stage(stale, kind, tab, action)
        stage(page, kind, tab, action)
        staged_request = page.evaluate("window.workSaveProbe.previews.at(-1)")
        page.evaluate("""() => {
            Object.assign(window.workSaveProbe, {calls: [], committed: false, lostReads: 0});
            window.abortWorldSave = true;
        }""")
        button(page, "Save").click()
        expect(page.get_by_role("alert")).to_contain_text("Retry the same Save", timeout=60000)
        inspect_preview(page, kind, committed, location, projected_text, "Save outcome not confirmed")
        assert snapshot(page) == before

        page.evaluate("window.workSaveProbe.loseNext = true")
        button(page, "Save").click()
        expect(page.get_by_role("alert")).to_contain_text("Injected post-commit readback loss", timeout=60000)
        lost = snapshot(page)
        head, result = accepted(lost)
        assert head["revision"] == old_head["revision"] + 1 and head["intent"] == old_head["intent"]
        inspect_preview(page, kind, committed, location, projected_text, "Save outcome not confirmed")
        page.evaluate("window.workSaveProbe.loseNext = false")
        if kind in ("clear_quay", "quest", "turn_in"):
            contextual["prepare_action"](page, tab, action)
        button(page, "Save").click()
        expect(button(page, "Save")).to_be_disabled(timeout=60000)
        expect(page.get_by_role("region", name="Action preview")).to_have_count(0)
        calls = page.evaluate("window.workSaveProbe.calls")
        assert len(calls) == 3 and calls[0] == calls[1] == calls[2] == staged_request
        if kind in ("clear_quay", "quest", "turn_in"):
            expected_focus = "Harbor matters" if kind == "clear_quay" else "Current situation"
            expect(page.get_by_role("heading", name=expected_focus, exact=True)).to_be_focused()
        request = calls[0]["request"]
        assert request["action"]["kind"] == kind
        assert request["artifactId"] == old_head["progress"]["artifactId"]
        assert head["progress"]["publicationId"] == request["publicationId"]
        assert snapshot(page) == lost

        if kind == "travel":
            button(stale, tab).click()
            button(stale, action).click()
        else:
            button(stale, "Save").click()
        expect(stale.get_by_role("alert")).to_be_visible(timeout=60000)
        assert any(word in stale.get_by_role("alert").inner_text().lower() for word in ("changed", "stale", "reopen"))
        expect(button(stale, "Save")).to_be_disabled()
        assert snapshot(stale) == lost
        resumed_location = "Ashen Reef" if kind == "travel" else location
        reopen(stale, origin, resumed_location)
        check_header(stale, result, resumed_location)
        assert snapshot(stale) == lost
        print("PASS " + json.dumps({
            "action": kind, "revision": head["revision"], "slot": head["intent"]["attempt"]["slotId"],
            "artifact": head["progress"]["artifactId"], "publication": request["publicationId"],
        }))
    finally:
        stale.close()


def journey(context, origin):
    context.add_init_script(game["ABORT_SAVE"])
    page = context.pages[0]
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    genesis = entry["new_world"](page, origin, ACCOUNT, "U1 Starfall")
    entry["finalization"](page, "Mara", "Quayward")
    initial, _ = entry["check_founder"](page, genesis, NAME)
    check_home(page)
    founder = json.loads(json.loads(initial["slots"][0]["raw"])["snapshot"])
    check_header(page, founder, "Starfall Port")
    assert QUEST not in founder["playerState"]["activeQuestIds"]
    width_matrix(page, origin, initial)

    journal_link(page, "Visit the Harbormaster's Office", "Current situation", initial)
    page.evaluate(driver["SAVE_PROBE"])
    stage(page, "clear_quay", "Home", "Accept assignment")
    inspect_preview(page, "clear_quay", founder, "Starfall Port", "Projected wallet: 16g 8s 0c",
                    "Acceptance prepared, not saved")
    assert snapshot(page) == initial
    button(page, "Save").click()
    expect(page.get_by_text("A Clear Quay acceptance saved.", exact=True)).to_be_visible(timeout=60000)

    before_withdraw = snapshot(page)
    _, assignment = accepted(before_withdraw)
    stage(page, "clear_quay", "Home", "Withdraw before work")
    inspect_preview(page, "clear_quay", assignment, "Starfall Port", "Projected wallet: 16g 8s 0c",
                    "Withdrawal prepared, not saved")
    assert snapshot(page) == before_withdraw
    b4["exit_preview"](page, "discard the unsaved action")
    b4["reopen_character"](page)
    assert snapshot(page) == before_withdraw
    print("PASS all-pane pending suppression for W1 accept and withdrawal")
    exercise(page, context, origin, "clear_quay", "Home", COMPLETE,
             "Starfall Port", "Projected wallet: 16g 8s 9c")
    paid = page.get_by_role("article", name="Harbor work")
    expect(paid).to_contain_text("Completed and paid.")
    expect(paid).to_contain_text("Payment received: 9 Copper Pennies for 1 hour of work.")
    expect(paid).to_contain_text("Last confirmed wallet: 16g 8s 9c")
    expect(paid.get_by_role("button")).to_have_count(0)
    exercise(page, context, origin, "quest", "Home", "Accept quest",
             "Starfall Port", "Projected journal:")
    expect(button(page, CONTACT)).to_have_count(0)
    expect(button(page, SURVEY)).to_have_count(0)
    journal_link(page, "View Soundings passage", "World", snapshot(page))
    button(page, "Home").click()
    button(page, "View known routes").press("Enter")
    expect(page.get_by_role("heading", name="World", exact=True)).to_be_focused()
    exercise(page, context, origin, "travel", "World", "Travel to Ashen Reef",
             "Starfall Port", "Projected destination: Ashen Reef")
    journal_link(page, "View Survey Anchorage", "Current situation", snapshot(page))
    expect(button(page, CONTACT)).to_have_count(0)
    expect(page.get_by_role("heading", name="Survey Anchorage")).to_be_visible()
    expect(page.get_by_text("Confirmed survey shifts: 0 / 4")).to_be_visible()
    exercise(page, context, origin, "survey", "Home", SURVEY,
             "Ashen Reef", "Projected survey shifts: 1 / 4")
    revision = accepted(snapshot(page))[0]["revision"]
    for offset in range(1, 4):
        b4["choose"](page, "Home", SURVEY)
        game["save"](page, revision + offset)
    expect(page.get_by_role("heading", name="Survey Anchorage")).to_be_focused()
    expect(button(page, SURVEY)).to_have_count(0)
    expect(button(page, CONTACT)).to_have_count(0)
    expect(button(page, SUBMIT)).to_have_count(0)
    journal_link(page, "View Soundings passage", "World", snapshot(page))
    b4["choose"](page, "World", "Travel to Starfall Port")
    game["save"](page, revision + 4)
    journal_link(page, "View the submission office", "Current situation", snapshot(page))
    before_inspection = snapshot(page)
    button(page, CONTACT).press("Enter")
    button(page, "Report Soundings findings").press("Enter")
    detail = page.get_by_role("region", name="Soundings details")
    expect(detail.get_by_role("heading", name="Report Soundings findings")).to_be_focused()
    expect(detail).to_contain_text("All four survey shifts are confirmed.")
    expect(detail.get_by_role("button")).to_have_text([SUBMIT, "Back to topics"])
    if os.environ.get("U1C_SCREENSHOTS"):
        page.screenshot(path=str(Path(os.environ["U1C_SCREENSHOTS"]) / "b1-report.png"))
    button(detail, "Back to topics").press("Enter")
    expect(button(page, "Report Soundings findings")).to_be_focused()
    button(page, "End conversation").press("Enter")
    expect(button(page, CONTACT)).to_be_focused()
    assert snapshot(page) == before_inspection
    expect(button(page, SURVEY)).to_have_count(0)
    exercise(page, context, origin, "turn_in", "Home", SUBMIT,
             PORT_OFFICE, "Projected wallet: 21g 8s 9c")
    expect(button(page, CONTACT)).to_have_count(0)
    button(page, "Quests").click()
    expect(page.get_by_text("Soundings payment received: 5 gold.", exact=True)).to_be_visible()
    expect(page.get_by_role("region", name="Quests").get_by_role("button", name=MUTATION)).to_have_count(0)
    assert not errors, errors
    final = snapshot(page)
    _, completed = accepted(final)
    assert completed["playerState"]["currency"] == {"gold": 21, "silver": 8, "copper": 9}
    return final, game["archive_transfer"](page)


def check_other_native_entries(chromium, origin):
    for suffix in ("", "?candidate"):
        with TemporaryDirectory(prefix="lineage-u1c-native-") as profile:
            with b4["launch"](chromium, profile) as context:
                page = context.pages[0]
                page.goto(f"{origin}/native-selected-session-qa.html{suffix}", wait_until="domcontentloaded")
                expect(page.locator("body")).to_have_attribute("data-seeded", "true", timeout=60000)
                page.get_by_role("button", name=re.compile(r"^Continue")).click(timeout=60000)
                expect(page.get_by_role("main", name="Native Character")).to_be_visible(timeout=60000)
                expect(button(page, "Home")).to_have_count(0)
                expect(page.locator("[data-world-gameplay]")).to_have_count(0)
                if suffix:
                    expect(button(page, "Save")).to_be_enabled()
                    expect(button(page, "Quick Save")).to_be_enabled()
                    button(page, "Activity").click()
                    expect(page.get_by_role("heading", name="Activity")).to_be_visible()
                else:
                    expect(button(page, "Save")).to_have_count(0)
                    expect(button(page, "World")).to_have_count(0)
                    expect(button(page, "Unequip").first).to_be_disabled()
    print("PASS real read-only native review and non-World candidate keep Character-first navigation and their own Save policy")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    args = parser.parse_args()
    endpoint = urlsplit(args.origin)
    assert args.origin == os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")
    assert endpoint.scheme == "http" and endpoint.hostname == "127.0.0.1" and endpoint.port
    assert not (endpoint.path or endpoint.query or endpoint.fragment)
    with sync_playwright() as playwright:
        with TemporaryDirectory(prefix="lineage-u1c-") as profile:
            with b4["launch"](playwright.chromium, profile) as context:
                final, archive = journey(context, args.origin)
            with b4["launch"](playwright.chromium, profile) as context:
                page = context.pages[0]
                reopen(page, args.origin, PORT_OFFICE)
                assert snapshot(page) == final
                print("PASS fresh Chromium process signed in and continued the exact original slot on Home")
        b4["restore"](playwright.chromium, args.origin, final, archive)
        check_other_native_entries(playwright.chromium, args.origin)

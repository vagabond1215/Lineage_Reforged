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


b4 = runpy.run_path(str(Path(__file__).with_name("world-clear-quay-b4-browser-qa.py")))
game, driver, entry = (b4[key] for key in ("game", "driver", "entry"))
button, snapshot, accepted = (driver[key] for key in ("button", "snapshot", "accepted"))
ACCOUNT, NAME = b4["ACCOUNT"], b4["NAME"]
CONTACT, COMPLETE = driver["CONTACT"], driver["COMPLETE"]
QUEST = "quest.ashen_reef_survey"
PORT_OFFICE = "Starfall Harbormaster's Office"
VIEWS = ((1280, 850), (768, 980), (375, 667), (320, 700), (844, 390))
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
    assert page.get_by_role("navigation", name="Gameplay destinations").get_by_role("button").all_inner_texts() == [
        "Character", "Inventory", "World", "Quests",
    ]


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
            for label in ("Character", "Inventory", "World", "Quests"):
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
            page.keyboard.press("Tab")
            expect(button(page, "Accept assignment")).to_be_focused()
            page.keyboard.press("Tab")
            expect(button(page, "Decline")).to_be_in_viewport()
            expect(button(page, "Decline")).to_be_focused()
            if os.environ.get("U1B_SCREENSHOTS"):
                page.screenshot(path=str(Path(os.environ["U1B_SCREENSHOTS"]) / f"{theme}-{width}x{height}.png"))
            page.keyboard.press("Enter")
            expect(contact).to_be_focused()
            button(page, "Character").click()
            expect(page.get_by_role("main", name="Native Character")).to_be_visible()
            button(page, "Home").click()
        assert snapshot(page) == initial
    page.set_viewport_size({"width": 1280, "height": 850})
    print("PASS Home, compact header and four destinations at five sizes in dark and light; keyboard/read-only graph unchanged")


def stage(page, kind, tab, action):
    if kind == "clear_quay":
        driver["open_work"](page)
    b4["choose"](page, tab, action)


def inspect_preview(page, kind, campaign, location, projected_text, status=None):
    preview = page.get_by_role("region", name="Action preview")
    for pane in ("Home", "World", "Character", "Inventory", "Quests"):
        button(page, pane).click()
        expect(preview.get_by_role("heading", name=status or LABEL[kind], exact=True)).to_be_visible()
        expect(preview).to_contain_text(projected_text)
        check_header(page, campaign, location)
    for control in ("Accept quest", COMPLETE, "Travel to Ashen Reef", "Travel to Starfall Port",
                    "Advance Ashen Reef survey shift", "Submit Soundings — 5 gold"):
        buttons = page.get_by_role("button", name=control, exact=True)
        if buttons.count():
            expect(buttons).to_be_disabled()
    journal = page.get_by_role("region", name="Quests")
    if kind in ("quest", "turn_in"):
        row = next(row for row in campaign["sessionState"]["questJournal"] if row["id"] == QUEST)
        expect(journal).to_contain_text(f"{row['category']} · {row['statusLabel']}")
    expect(page.locator("header")).not_to_contain_text(projected_text)
    button(page, "World").click()
    if kind == "travel":
        expect(page.get_by_role("region", name="World")).to_contain_text(f"Current location: {location}")
        assert not page.get_by_role("region", name="World").get_by_text(projected_text).count()
        direct_routes = page.get_by_role("region", name="World").get_by_role("button")
        assert direct_routes.count() > 0
        for route in direct_routes.all():
            expect(route).to_be_disabled()
    button(page, "Home").click()
    if kind == "clear_quay":
        driver["open_work"](page)
        expect(page.get_by_role("article", name="Harbor work")).to_contain_text("Accepted assignment.")
        expect(page.get_by_text("Payment received:", exact=False)).to_have_count(0)
        expect(button(page, COMPLETE)).to_be_disabled()


def exercise(page, context, origin, kind, tab, action, location, projected_text):
    before = snapshot(page)
    old_head, committed = accepted(before)
    stage(page, kind, tab, action)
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
        button(page, "Save").click()
        expect(button(page, "Save")).to_be_disabled(timeout=60000)
        expect(page.get_by_role("region", name="Action preview")).to_have_count(0)
        calls = page.evaluate("window.workSaveProbe.calls")
        assert len(calls) == 3 and calls[0] == calls[1] == calls[2]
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

    driver["open_work"](page)
    driver["commit_work"](page, "Accept assignment", "A Clear Quay acceptance saved.")
    page.evaluate(driver["SAVE_PROBE"])
    exercise(page, context, origin, "clear_quay", "Home", COMPLETE,
             "Starfall Port", "Projected wallet: 16g 8s 9c")
    exercise(page, context, origin, "quest", "Quests", "Accept quest",
             "Starfall Port", "Projected journal:")
    button(page, "Home").click()
    button(page, "View known routes").press("Enter")
    expect(page.get_by_role("heading", name="World", exact=True)).to_be_focused()
    exercise(page, context, origin, "travel", "World", "Travel to Ashen Reef",
             "Starfall Port", "Projected destination: Ashen Reef")
    exercise(page, context, origin, "survey", "Quests", "Advance Ashen Reef survey shift",
             "Ashen Reef", "Projected survey shifts: 1 / 4")
    revision = accepted(snapshot(page))[0]["revision"]
    for offset in range(1, 4):
        b4["choose"](page, "Quests", "Advance Ashen Reef survey shift")
        game["save"](page, revision + offset)
    b4["choose"](page, "World", "Travel to Starfall Port")
    game["save"](page, revision + 4)
    exercise(page, context, origin, "turn_in", "Quests", "Submit Soundings — 5 gold",
             PORT_OFFICE, "Projected wallet: 21g 8s 9c")
    assert not errors, errors
    final = snapshot(page)
    _, completed = accepted(final)
    assert completed["playerState"]["currency"] == {"gold": 21, "silver": 8, "copper": 9}
    return final, game["archive_transfer"](page)


def check_other_native_entries(chromium, origin):
    for suffix in ("", "?candidate"):
        with TemporaryDirectory(prefix="lineage-u1b-native-") as profile:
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
        with TemporaryDirectory(prefix="lineage-u1b-") as profile:
            with b4["launch"](playwright.chromium, profile) as context:
                final, archive = journey(context, args.origin)
            with b4["launch"](playwright.chromium, profile) as context:
                page = context.pages[0]
                reopen(page, args.origin, PORT_OFFICE)
                assert snapshot(page) == final
                print("PASS fresh Chromium process signed in and continued the exact original slot on Home")
        b4["restore"](playwright.chromium, args.origin, final, archive)
        check_other_native_entries(playwright.chromium, args.origin)

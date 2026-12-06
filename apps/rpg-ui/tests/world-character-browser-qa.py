"""Exercise ordinary U2 Character inspection alongside the existing World Save owner."""
import argparse
import os
import re
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


driver = runpy.run_path(str(Path(__file__).with_name("world-u1d-independent-browser-qa.py")))
character = driver["character"]
graph, retained = driver["graph"], driver["retained"]
press, button, region = driver["press"], driver["button"], driver["region"]
create, reopen = driver["create_founder"], driver["reopen"]
ACCOUNT = "U2 Character Ordinary"
FIRST = "AriandelNorthwindHarborward"
NATIVE_PAGE = "/native-character-panel-qa.html"


def owner_page(chromium, origin):
    with chromium.launch(executable_path=os.environ["CHROMIUM_EXECUTABLE"]) as browser:
        page = browser.new_page(viewport={"width": 375, "height": 667})
        page.goto(origin + NATIVE_PAGE)
        state = page.locator("#native-qa-state")
        expect(state).to_have_attribute("data-bow-location", "worn")
        start = int(state.get_attribute("data-gear-revision"))
        press(page, "Inspect Short Bow in Weapon Right", "Space")
        expect(region(page, "Selected gear details")).to_be_visible()
        page.get_by_role("button", name="Unequip", exact=True).first.click()
        expect(state).to_have_attribute("data-bow-location", "bag")
        expect(state).to_have_attribute("data-gear-revision", str(start + 1))
        press(page, "Inventory")
        press(page, "Equip Short Bow")
        expect(state).to_have_attribute("data-bow-location", "worn")
        expect(state).to_have_attribute("data-gear-revision", str(start + 2))
        press(page, "Use Bread Loaf")
        expect(state).to_have_attribute("data-bread-quantity", "1")
        expect(state).to_have_attribute("data-retained-mutations", "3")
        page.goto(origin + NATIVE_PAGE + "?selected")
        expect(page.locator('[data-native-review="true"][data-native-candidate="false"]')).to_be_visible()
        expect(page.locator("[data-slot-id]")).to_have_count(38)
        for control in page.get_by_role("button", name="Unequip", exact=True).all():
            expect(control).to_be_disabled()
        expect(button(page, "Save")).to_have_count(0)
        expect(button(page, "Open Inventory")).to_have_count(0)
        press(page, "Inventory")
        expect(button(page, "Use Bread Loaf")).to_be_disabled()
        press(page, "Return to menu")
        expect(page.locator('[data-returned="true"]')).to_have_count(1)

        page.goto(origin + "/native-selected-session-qa.html?candidate")
        expect(page.locator("body")).to_have_attribute("data-seeded", "true", timeout=60000)
        page.get_by_role("button", name=re.compile(r"^Continue")).click(timeout=60000)
        expect(page.locator('[data-native-review="true"][data-native-candidate="true"]')).to_be_visible()
        expect(button(page, "Open Inventory")).to_have_count(0)
        right_hand = page.locator('[data-slot-id="slot.equipment.weapon.right"]')
        expect(button(right_hand, "Inspect Short Bow in Weapon Right")).to_be_visible()
        press(right_hand, "Unequip")
        expect(button(right_hand, "Inspect Short Bow in Weapon Right")).to_have_count(0)
        press(page, "Inventory")
        press(page, "Equip Short Bow")
        expect(button(page, "Equip Short Bow")).to_have_count(0)
        press(page, "Character")
        expect(button(right_hand, "Inspect Short Bow in Weapon Right")).to_be_visible()
    print("PASS non-World selected candidate moves Short Bow; native item-owner fixture commits Unequip, Equip and Use")
    print("PASS default InGameShell native review stays read-only")


def check_geometry(page):
    assert page.evaluate("""() => {
      const pane = document.querySelector('.world-gameplay-panel');
      const main = document.querySelector("main[aria-label='World Character']");
      return document.documentElement.scrollWidth <= innerWidth && pane.scrollWidth <= pane.clientWidth &&
        (main === null || (main.scrollWidth <= main.clientWidth && main.clientHeight === main.offsetHeight &&
          getComputedStyle(main).overflowY === 'visible'));
    }""")
    for name in ("Save", "Back to World Characters", "Open Inventory"):
        expect(button(page, name)).to_be_in_viewport()


def capture(page, label):
    folder = os.environ.get("U2_SCREENSHOTS")
    if folder:
        page.screenshot(path=str(Path(folder) / (label + ".png")))


def viewports(page, origin, name, initial):
    player = retained(initial)[1]["playerState"]
    for theme in ("dark", "light"):
        page.evaluate("(theme) => localStorage.setItem('cataclysm-rpg.theme-mode', theme)", theme)
        reopen(page, origin, ACCOUNT, name)
        expect(page.locator("html")).to_have_attribute("data-theme", theme)
        for width, height in driver["VIEWS"]:
            page.set_viewport_size({"width": width, "height": height})
            press(page, "Home")
            character["browse_character"](page, player, lambda: check_geometry(page),
                                           check_inspection=width in (320, 844))
            if width in (320, 768, 1280):
                capture(page, f"inventory-{theme}-{width}x{height}")
            rail = character["shell_navigation"](page)
            press(rail, "Character", "Space")
            pane, navigation = character["section"](page, "Overview")
            page.keyboard.press("Tab")
            expect(button(navigation, "Overview")).to_be_focused()
            assert button(navigation, "Overview").evaluate("node => getComputedStyle(node).outlineStyle") != "none"
            if width in (320, 844, 1280):
                capture(page, f"character-{theme}-{width}x{height}")
            press(navigation, "Equipment", "Space")
            character["section"](page, "Equipment")
            check_geometry(page)
            if width in (320, 844):
                capture(page, f"equipment-{theme}-{width}x{height}")
        assert graph(page) == initial
    page.set_viewport_size({"width": 1280, "height": 850})
    print("PASS long-name Character and Inventory at six CSS viewports and both themes; exact data, keyboard focus and raw graph equal")


def stage_and_browse(page, raw, scene, action, check_inspection=True):
    driver["stage"](page, action)
    request = page.evaluate("window.u1dTrace.previews.at(-1)")
    trace = page.evaluate("({previews: window.u1dTrace.previews, saves: window.u1dTrace.saves})")
    assert request

    def check():
        driver["checked_preview"](page, scene, raw, action)
        check_geometry(page)

    check()
    character["browse_character"](page, retained(raw)[1]["playerState"], check,
                                   check_inspection=check_inspection)
    assert page.evaluate("({previews: window.u1dTrace.previews, saves: window.u1dTrace.saves})") == trace
    assert graph(page) == raw
    return request


def verify_retained_skills(before, after, kind):
    previous = retained(before)[1]["playerState"]["skills"]
    campaign = retained(after)[1]
    expected = {skill["id"]: dict(skill) for skill in previous}
    if kind == "survey":
        result = campaign["nativeSurvey"]["results"][-1]
        earned = result["material"]["skill"]
        skill_id = ("skill.resource.identify.flora" if result["stage"] == "ruins_confirmation"
                    else "skill.knowledge.general_lore")
        current = expected.get(skill_id, {"id": skill_id})
        assert earned["skillId"] == skill_id
        assert earned["rankBefore"] == current.get("rank", 0)
        assert earned["appliedDelta"] in (0, 1)
        assert earned["rankAfter"] == earned["rankBefore"] + earned["appliedDelta"]
        if earned["appliedDelta"]:
            expected[skill_id] = {**current, "rank": earned["rankAfter"], "source": "trained"}
    actual = campaign["playerState"]["skills"]
    assert len(actual) == len(expected) and {skill["id"]: skill for skill in actual} == expected


def ordinary(chromium, origin):
    scene, action = driver["Scene"], driver["Action"]
    payment = driver["check_payment"]
    with TemporaryDirectory(prefix="lineage-u2-browser-") as profile:
        def launch(path):
            return chromium.launch_persistent_context(path, executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                                                       viewport={"width": 1280, "height": 850})

        with launch(profile) as context:
            page = context.pages[0]
            name, initial = create(page, origin, ACCOUNT, FIRST)
            viewports(page, origin, name, initial)
            page.evaluate(driver["TRACE"])
            take = driver["work_action"](driver["TAKE"], "accept", "Acceptance", "16g 8s 0c")
            request = stage_and_browse(page, initial, scene(driver["PORT"]), take)
            raw = driver["save"](page, initial, request["request"])

            stale = context.new_page()
            try:
                reopen(stale, origin, ACCOUNT, name)
                complete = driver["work_action"](driver["COMPLETE"], "complete", "Work", "16g 8s 9c")
                driver["stage"](stale, complete)
                request = stage_and_browse(page, raw, scene(driver["PORT"]), complete)
                page.evaluate("Object.assign(window.u1dTrace, {saves: [], fault: 'abort'})")
                press(page, "Save")
                expect(page.get_by_role("alert")).to_contain_text("Retry the same Save", timeout=45000)
                character["browse_character"](page, retained(raw)[1]["playerState"],
                    lambda: driver["checked_preview"](page, scene(driver["PORT"]), raw, complete, unknown=True))
                assert graph(page) == raw
                paid = driver["save"](page, raw, request["request"])
                assert page.evaluate("window.u1dTrace.saves") == [request, request]
                payment(raw, paid, copper=True)
                verify_retained_skills(initial, paid, "clear_quay")
                press(stale, "Save")
                expect(stale.get_by_role("alert")).to_contain_text("Reopen", timeout=45000)
                expect(button(stale, "Save")).to_be_disabled()
                assert graph(stale) == paid
            finally:
                stale.close()

            steps = [
                (driver["PORT"], action(driver["ACCEPT"], "quest", "Soundings acceptance prepared, not saved",
                                        "Projected journal:", driver["OFFER"])),
                (driver["PORT"], action(driver["OUTWARD"], "travel", "Travel prepared, not saved",
                                        "Projected destination: Ashen Reef")),
                *((driver["REEF"], action(driver["SURVEY"], "survey", "Survey shift prepared, not saved",
                                          f"Projected survey shifts: {shift} / 4")) for shift in range(1, 5)),
                (driver["REEF"], action(driver["RETURN"], "travel", "Travel prepared, not saved",
                                        f'Projected destination: {driver["OFFICE"]}')),
                (driver["OFFICE"], action(driver["SUBMIT"], "turn_in", "Soundings report prepared, not saved",
                                          "Projected wallet: 21g 8s 9c", driver["REPORT"]))
            ]
            raw = paid
            for index, (place, next_action) in enumerate(steps):
                request = stage_and_browse(page, raw, scene(place), next_action, check_inspection=index in (0, 1, 2, 7))
                previous = raw
                raw = driver["save"](page, raw, request["request"])
                verify_retained_skills(previous, raw, next_action.kind)
                print(f'PASS U2 {next_action.label}, revision {retained(raw)[0]["revision"]}, retained skills verified')
            payment(previous, raw, copper=False)
            head, campaign, _ = retained(raw)
            player = campaign["playerState"]
            assert player["currency"] == driver["FINAL_WALLET"]
            for key in ("coreData", "attributes", "traits", "inventory", "gear"):
                assert player[key] == retained(initial)[1]["playerState"][key], key
            press(page, "Home")
            character["browse_character"](page, player)
            press(page, driver["ROSTER"])
            driver["continue_world"](page, name)
            assert graph(page) == raw
            archive = page.evaluate("""async () => {
                const {openCleanEpochAccountStore} = await import('/src/game-shell/cleanEpochAccountStore.ts');
                const store = await openCleanEpochAccountStore();
                try { return await store.exportArchive(); } finally { store.close(); }
            }""")
        with launch(profile) as context:
            page = context.pages[0]
            reopen(page, origin, ACCOUNT, name)
            assert graph(page) == raw
            character["browse_character"](page, player)

    with TemporaryDirectory(prefix="lineage-u2-restore-") as profile:
        with launch(profile) as context:
            page = context.pages[0]
            page.goto(origin)
            page.locator("summary").filter(has_text="Restore epoch backup").press("Enter")
            page.get_by_label("Choose epoch backup file").set_input_files({
                "name": "u2-disposable.json", "mimeType": "application/json", "buffer": archive.encode()
            })
            expect(page.get_by_role("option", name=ACCOUNT)).to_have_count(1, timeout=60000)
            reopen(page, origin, ACCOUNT, name)
            assert graph(page) == raw
            character["browse_character"](page, player)
    print(f'PASS U2 pending requests, exact retry and stale refusal, roster/cold/archive at revision {head["revision"]}, '
          f'generation {head["intent"]["slotGenerationId"]}, {player["currency"]}')


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    parser.add_argument("--native-only", action="store_true")
    args = parser.parse_args()
    endpoint = urlsplit(args.origin)
    assert args.origin == os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")
    assert endpoint.scheme == "http" and endpoint.hostname == "127.0.0.1" and endpoint.port
    assert not (endpoint.path or endpoint.query or endpoint.fragment or endpoint.username or endpoint.password)
    with sync_playwright() as playwright:
        if args.native_only:
            owner_page(playwright.chromium, args.origin)
        else:
            ordinary(playwright.chromium, args.origin)

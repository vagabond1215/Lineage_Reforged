"""Compare D2 caller behavior on a task-owned new-ui-development Vite origin."""
import json
import os
import re
import runpy
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

HERE = Path(__file__).resolve().parent
ACCOUNT = runpy.run_path(str(HERE / "first-world-a3b-ui-browser-qa.py"))
PANELS = ("activity", "chronicle", "codex", "quests", "world")
ITEM_HEADINGS = re.compile(r"^(Amber record|Zephyr record)$")
EMPTY_LIST = {
    "activity": "No activities match the active search.",
    "chronicle": "No chronicle entries match the active search.",
    "codex": "No codex entries match the active filters.",
    "quests": "No quests match the active search.",
    "world": "No world records match the active search.",
}
DETAIL_HEADINGS = re.compile(r"^(Amber details|Zephyr details|Fixture section note)$")
DEFAULT_LAYOUT = "mx-auto w-full max-w-7xl p-4 sm:p-5 lg:p-6"


def panel_witness(context, origin, panel):
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"{origin}/tests/fixtures/d2-optional-props.html?panel={panel}")
    witness = page.get_by_test_id("panel-witness")
    rows = witness.locator("button.forged-list-item").filter(has=page.get_by_role("heading", name=ITEM_HEADINGS))
    search = page.get_by_label("Filter fixture records")
    section = page.get_by_label("Show section note")
    callback = page.get_by_label("Last pin callback")
    amber = rows.filter(has=page.get_by_role("heading", name="Amber record", exact=True))
    zephyr = rows.filter(has=page.get_by_role("heading", name="Zephyr record", exact=True))
    active = rows.and_(witness.locator(".is-active"))
    detail_headings = witness.locator("h3").filter(has_text=DETAIL_HEADINGS)
    states = []

    def check(expected_selection, headings):
        if expected_selection:
            expect(active).to_have_count(1)
            expect(active.get_by_role("heading", name=expected_selection, exact=True)).to_be_visible()
        else:
            expect(active).to_have_count(0)
        expect(detail_headings).to_have_text(headings)
        states.append([expected_selection, detail_headings.all_text_contents()])

    expect(rows, f"{panel} rows and page errors {errors}").to_have_count(2)
    expect(amber.get_by_role("button", name="Remove pin")).to_be_visible()
    check("Amber record", ["Amber details"])
    expect(witness.get_by_role("heading", name="Amber details").locator("xpath=../..").locator("xpath=..").locator("p")).to_have_text("")
    zephyr.get_by_role("button", name="Pin item").click()
    expect(callback).to_have_text("fixture.zephyr")
    expect(zephyr.get_by_role("button", name="Remove pin")).to_be_visible()
    check("Amber record", ["Amber details"])
    zephyr.focus()
    expect(zephyr).to_be_focused()
    page.keyboard.press("Enter")
    check("Zephyr record", ["Zephyr details"])

    section.check()
    check("Zephyr record", ["Zephyr details", "Fixture section note"])
    search.fill("Amber")
    check("Amber record", ["Amber details", "Fixture section note"])
    search.fill("no fixture record matches this")
    expect(rows).to_have_count(0)
    expect(witness.get_by_text(EMPTY_LIST[panel], exact=True)).to_be_visible()
    check(None, ["Fixture section note"])
    section.uncheck()
    check(None, [])
    search.fill("")
    check("Zephyr record", ["Zephyr details"])
    expect(zephyr.get_by_role("button", name="Remove pin")).to_be_visible()
    assert not errors, (panel, errors)
    result = {"states": states, "pin": callback.inner_text(), "pinned": ["fixture.amber", "fixture.zephyr"]}
    page.close()
    return result


def launcher_witness(context, origin):
    page = context.pages[0]
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    response = page.goto(origin)
    assert response and response.status == 200
    ACCOUNT["register"](page, "D2 Layout Witness")
    graph_before = ACCOUNT["snapshot"](page)
    button = page.get_by_role("button", name="Open existing launcher", exact=True)
    button.focus()
    expect(button).to_be_focused()
    page.keyboard.press("Enter")
    nav = page.get_by_role("navigation", name="Launcher sections")
    expect(nav).to_be_visible()
    inner = page.locator("main > div")
    layouts = []
    for section, css in (("Characters", "w-full p-0"), ("Legacy", DEFAULT_LAYOUT),
                         ("Chronicles", DEFAULT_LAYOUT), ("Bloodlines", DEFAULT_LAYOUT), ("Characters", "w-full p-0")):
        selector = nav.get_by_role("button", name=section, exact=True)
        selector.focus()
        expect(selector).to_be_focused()
        page.keyboard.press("Enter")
        expect(selector).to_have_attribute("aria-current", "page")
        expect(inner).to_have_attribute("class", css)
        layouts.append([section, inner.get_attribute("class")])
    assert ACCOUNT["snapshot"](page) == graph_before
    assert not errors, errors
    return {"layouts": layouts, "graphPreserved": True}


if __name__ == "__main__":
    origin, = sys.argv[1:]
    assert origin == os.environ["LINEAGE_TASK_OWNED_ORIGIN"] and origin.startswith("http://127.0.0.1:")
    result = {}
    with sync_playwright() as playwright:
        browser = playwright.chromium
        launch = {"executable_path": os.environ["CHROMIUM_EXECUTABLE"], "viewport": {"width": 1440, "height": 1000}}
        with TemporaryDirectory(prefix="lineage-d2-panels-") as profile:
            with browser.launch_persistent_context(profile, **launch) as context:
                result["panels"] = {panel: panel_witness(context, origin, panel) for panel in PANELS}
        with TemporaryDirectory(prefix="lineage-d2-launcher-") as profile:
            with browser.launch_persistent_context(profile, **launch) as context:
                result["launcher"] = launcher_witness(context, origin)
    print(json.dumps(result, sort_keys=True))

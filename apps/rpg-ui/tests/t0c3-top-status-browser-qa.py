"""Measure the mounted selected status header and an explicitly injected condition fixture."""
import argparse
import json
import math
import os
import re
import runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError
from playwright.sync_api import expect, sync_playwright

ACCOUNT = "T0-C3B Disposable"
WIDTHS = (320, 375, 639, 640, 641, 1099, 1100, 1101, 1440)
INTERACTION_WIDTHS = (320, 375, 640, 1100, 1440)
TARGET = "/tests/fixtures/t0c3-top-status-layout.html"
CLASSIC_ROUTE = "/t0c3b-top-status?classicUi=1"
AREAS = {
    "narrow": ("calendar controls", "resources resources", "body body", "alerts alerts"),
    "medium": ("calendar calendar alerts controls", "resources resources body body"),
    "wide": ("calendar resources body alerts controls",),
}
MEASURE = """
(header) => {
  const grid = header.querySelector('.top-status-layout');
  const box = el => ({...el.getBoundingClientRect().toJSON(),
    scrollWidth: el.scrollWidth, clientWidth: el.clientWidth});
  const parts = Object.fromEntries(['calendar', 'resources', 'body', 'alerts', 'controls'].map(name => {
    const element = grid.querySelector('.top-status-' + name);
    return [name, {...box(element), area: getComputedStyle(element).gridArea}];
  }));
  return {width: innerWidth, document: box(document.documentElement), body: box(document.body),
    header: box(header), grid: box(grid), parts, display: getComputedStyle(grid).display,
    areas: getComputedStyle(grid).gridTemplateAreas,
    resourceTracks: box(grid.querySelector('.top-status-resources > div')),
    nutrition: box(grid.querySelector('.nutrition-preview'))};
}
"""
PANEL = """
(el) => {
  const rect = el.getBoundingClientRect();
  const insideX = Math.max(0, rect.left) + (Math.min(innerWidth, rect.right) - Math.max(0, rect.left)) / 2;
  const insideY = Math.max(0, rect.top) + (Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top)) / 2;
  const hit = document.elementFromPoint(insideX, insideY);
  return {...rect.toJSON(), viewportWidth: innerWidth, viewportHeight: innerHeight,
    documentScrollWidth: document.documentElement.scrollWidth, scrollX,
    coveredAtVisibleCenter: !(hit && el.contains(hit))};
}
"""


def button(scope, name):
    return scope.get_by_role("button", name=name, exact=isinstance(name, str))


def header(page):
    return page.locator("header").filter(has=page.locator(".top-status-layout"))


def must(state, message, **details):
    if not state:
        raise AssertionError(f"{message} {json.dumps(details, sort_keys=True)}")


def record_failure(row, case, error):
    row.setdefault("failures", []).append({"case": case, "error": str(error)})


def geometry(bar, width):
    values = bar.evaluate(MEASURE)
    must(values["width"] == width and values["display"] == "grid", "Viewport or CSS grid differs", actual=values)
    mode = "wide" if width >= 1100 else "medium" if width >= 640 else "narrow"
    expected = AREAS[mode]
    must(tuple(re.findall(r'"([^"]+)"', values["areas"])) == expected, "Computed grid areas differ", actual=values)
    for name in ("document", "body", "header", "grid", "resourceTracks", "nutrition"):
        box = values[name]
        must(box["left"] >= -1 and box["right"] <= width + 1 and box["scrollWidth"] <= box["clientWidth"] + 1,
             "Closed layout has horizontal overflow", element=name, box=box)
    previous_bottom = -1
    for areas in expected:
        parts = [values["parts"][area] for area in dict.fromkeys(areas.split())]
        centers = [part["top"] + part["height"] / 2 for part in parts]
        must(max(centers) - min(centers) <= 1 and min(part["top"] for part in parts) >= previous_bottom - 1,
             "Measured grid row placement differs", row=areas, parts=parts)
        previous_bottom = max(part["bottom"] for part in parts)
    for name, part in values["parts"].items():
        must(part["area"] == name and part["left"] >= -1 and part["right"] <= width + 1 and
             part["scrollWidth"] <= part["clientWidth"] + 1, "Grid area is misplaced or overflowing", part=part)
    return values


def panel_measurement(row, name, panel, output, page, child=None):
    expect(panel).to_be_visible(timeout=3000)
    box = panel.evaluate(PANEL)
    panel_result = row.setdefault("panels", {}).setdefault(name, {})
    panel_result["geometry"] = box
    page.screenshot(path=output / f"{row['scope']}-{row['width']}-{name}.png", animations="disabled")
    if child:
        expect(child).to_be_visible(timeout=3000)
        child_box = child.evaluate(PANEL)
        panel_result["child"] = child_box
        if child_box["left"] < -1 or child_box["right"] > child_box["viewportWidth"] + 1 or child_box["coveredAtVisibleCenter"]:
            record_failure(row, name, f"Panel control is clipped or covered: {child_box}")
    if (box["left"] < -1 or box["right"] > box["viewportWidth"] + 1 or box["top"] < -1
            or box["bottom"] > box["viewportHeight"] + 1 or box["coveredAtVisibleCenter"]
            or box["documentScrollWidth"] > box["viewportWidth"] + 1 or abs(box["scrollX"]) > 1):
        record_failure(row, name, f"Open panel exceeds or is clipped by the viewport: {box}")
    return panel_result


def verify_closed_controls(bar, saved, normal):
    resources = bar.get_by_role("group", name="Character resources", exact=True)
    observed = {}
    for label, key in (("HP", "hp"), ("MP", "mp"), ("Stamina", "stamina")):
        owner = saved["resources"][key]
        meter = resources.get_by_role("meter", name=label, exact=True)
        expect(meter).to_have_attribute("aria-valuenow", str(owner["current"]))
        expect(meter).to_have_attribute("aria-valuemax", str(owner["max"]))
        expect(meter).to_have_attribute("aria-valuetext",
                                       re.compile(rf"^{owner['current']} of {owner['max']}(?:, \w+)?$"))
        observed[label] = {"current": owner["current"], "max": owner["max"], "text": meter.get_attribute("aria-valuetext")}
    nutrition = bar.get_by_role("group", name="Energy and hydration", exact=True)
    body = saved["bodyState"]
    energy = math.floor(body["resolved"]["effectiveEnergy"] + 0.5)
    hydration = body["hydrationLevel"]
    expect(nutrition.locator(f'[aria-label="Tracked energy {energy} of 100"]')).to_have_text(str(energy))
    expect(nutrition.get_by_role("meter", name="Water", exact=True)).to_have_attribute("aria-valuenow", str(hydration))
    expect(nutrition.get_by_role("img", name="Illustrative energy balance with zero at the center; not tracked gameplay data")).to_be_visible()
    expect(nutrition.get_by_role("group", name="Protein, carbs and fat bars are a visual prototype, not tracked reserves")).to_be_visible()
    expect(nutrition.get_by_role("meter")).to_have_count(1)
    expect(nutrition.get_by_text("PREVIEW", exact=True)).to_be_visible()
    calendar = button(bar, re.compile("Open calendar and climate context: .*Current weather is unavailable"))
    bell = button(bar, "Open notifications")
    settings = button(bar, "Open settings")
    for control in (calendar, bell, settings):
        expect(control).to_be_enabled()
        expect(control).to_be_visible()
        box = control.evaluate(PANEL)
        must(not box["coveredAtVisibleCenter"], "Closed control is covered", geometry=box)
    if normal:
        alerts = bar.get_by_role("group", name="Active conditions", exact=True)
        expect(alerts.get_by_role("button")).to_have_count(0)
        expect(alerts).to_be_empty()
    return {"owner_meters": observed, "energy": energy, "water": hydration, "normal_conditions_empty": normal}


def calendar_interaction(page, bar, row, output):
    control = button(bar, re.compile("Open calendar and climate context:"))
    region = bar.get_by_role("region", name="Calendar and climate detail")
    expect(control).to_have_attribute("aria-expanded", "false")
    control.click()
    expect(control).to_have_attribute("aria-expanded", "true")
    evidence = panel_measurement(row, "calendar", region, output, page)
    expect(region.get_by_role("heading", name="Current Time", exact=True)).to_be_visible()
    control.press("Tab")
    expect(region).to_be_focused()
    page.keyboard.press("Escape")
    expect(region).to_have_count(0)
    expect(control).to_be_focused()
    control.press("Enter")
    expect(region).to_be_visible()
    control.press("Escape")
    expect(control).to_have_attribute("aria-expanded", "false")
    expect(control).to_be_focused()
    evidence["interactions"] = ["pointer open", "Tab to region", "Escape returned focus", "Enter reopened", "Escape closed from trigger"]


def check_notifications(panel):
    expect(panel).to_be_visible()
    heading = panel.get_by_role("heading", name="Notifications", exact=True)
    for element in (panel, heading, button(panel, "Close")):
        box = element.evaluate(PANEL)
        must(0 <= box["left"] and box["right"] <= box["viewportWidth"]
             and 0 <= box["top"] and box["bottom"] <= box["viewportHeight"]
             and not box["coveredAtVisibleCenter"] and box["scrollX"] == 0
             and box["documentScrollWidth"] <= box["viewportWidth"], "Clipped or covered", box=box)
    edges = panel.evaluate("""el => {
      const {left, right, top, bottom, width, height} = el.getBoundingClientRect();
      return [[left+2, top+height/2], [right-2, top+height/2],
              [left+width/2, top+2], [left+width/2, bottom-2]].map(
        ([x,y]) => el.contains(document.elementFromPoint(x,y)));
    }""")
    must(all(edges), "Popup edge covered", hits=edges)
    return panel.evaluate(PANEL)


def notification_interaction(page, bar, row, output):
    control = button(bar, "Open notifications")
    panel = bar.locator(".forged-overlay").filter(has=page.get_by_role("heading", name="Notifications", exact=True))
    close = button(panel, "Close")
    control.press("Space")
    evidence = panel_measurement(row, "notifications", panel, output, page, close)
    check_notifications(panel)
    expect(control).to_have_text(str(panel.get_by_role("article").count()))
    if row["scope"] == "ordinary":
        article = panel.get_by_role("article").first
        expect(article).to_be_in_viewport()
        assert not article.evaluate(PANEL)["coveredAtVisibleCenter"]
    control.press("Tab")
    expect(close).to_be_focused()
    close.click()
    expect(panel).to_have_count(0)
    control.click()
    expect(panel).to_be_visible()
    control.press("Enter")
    expect(panel).to_have_count(0)
    evidence["interactions"] = ["Space opened", "Tab to Close", "pointer Close", "pointer reopened", "Enter toggled closed"]


def resize_open_panel(page, output, scope, long_list=False):
    bar = header(page)
    control = button(bar, "Open notifications")
    control.press("Enter")
    panel = bar.locator(".forged-overlay").filter(has=page.get_by_role("heading", name="Notifications"))
    results = []
    for width, height in [(1440, 1000), (1099, 800), (640, 360), (639, 360), (385, 667), (384, 667),
                          (383, 667), (320, 667), (375, 667), (641, 667), (1101, 800)]:
        page.set_viewport_size({"width": width, "height": height})
        box = check_notifications(panel)
        if width > 384:
            assert box["right"] == control.evaluate(PANEL)["right"]
        results.append(box)
        page.screenshot(path=output / f"{scope}-resize-{width}.png", animations="disabled")
        if long_list and width == 320:
            articles = panel.get_by_role("article")
            expect(articles).to_have_count(20)
            expect(articles.first).to_be_in_viewport()
            expect(articles.last).not_to_be_in_viewport()
            articles.last.scroll_into_view_if_needed()
            expect(articles.last).to_be_in_viewport()
            expect(articles.last.get_by_role("heading")).to_have_text("Fixture notice 20")
            assert articles.last.evaluate("el => el.parentElement.scrollTop > 0")
            assert not articles.last.evaluate(PANEL)["coveredAtVisibleCenter"]
            check_notifications(panel)
            page.screenshot(path=output / "long-bottom.png", animations="disabled")
    control.press("Tab")
    expect(button(panel, "Close")).to_be_focused()
    page.keyboard.press("Enter")
    expect(panel).to_have_count(0)
    return results


def settings_interaction(page, bar, row, output):
    control = button(bar, "Open settings")
    panel = bar.locator("#top-bar-settings-detail")
    save = button(panel, "Save")
    expect(control).to_have_attribute("aria-expanded", "false")
    control.click()
    expect(control).to_have_attribute("aria-expanded", "true")
    evidence = panel_measurement(row, "settings", panel, output, page, save)
    control.press("Tab")
    expect(save).to_be_focused()
    control.press("Space")
    expect(panel).to_have_count(0)
    expect(control).to_have_attribute("aria-expanded", "false")
    evidence["interactions"] = ["pointer opened", "Tab reached Save without activation", "Space toggled closed"]


def condition_interaction(page, bar, row, output):
    warning = button(bar, re.compile(r"Thirsty, warning\. Inspect condition details"))
    critical = button(bar, re.compile(r"Exhausted, critical\. Inspect condition details"))
    region = bar.get_by_role("region", name="Condition details")
    close = button(region, "Close")
    expect(warning).to_be_visible()
    expect(critical).to_be_visible()
    expect(warning).to_have_attribute("aria-expanded", "false")
    warning.click()
    expect(warning).to_have_attribute("aria-expanded", "true")
    evidence = panel_measurement(row, "conditions", region, output, page, close)
    expect(region.get_by_text("Water needed", exact=True)).to_be_visible()
    expect(region.get_by_text("Rest needed", exact=True)).to_be_visible()
    expect(region.get_by_text("warning · declining", exact=True)).to_be_visible()
    expect(region.get_by_text("critical · declining", exact=True)).to_be_visible()
    warning.press("Tab")
    expect(critical).to_be_focused()
    page.keyboard.press("Tab")
    expect(region).to_be_focused()
    page.keyboard.press("Escape")
    expect(warning).to_be_focused()
    expect(region).to_have_count(0)
    critical.press("Space")
    expect(region).to_be_visible()
    close.click()
    expect(region).to_have_count(0)
    expect(critical).to_be_focused()
    evidence["interactions"] = ["warning pointer opened", "Tab to details", "Escape returned focus to warning",
                                "critical Space opened", "Close returned focus to critical"]


def run_width(page, width, scope, output, saved=None):
    page.set_viewport_size({"width": width, "height": 1000})
    row = {"width": width, "scope": scope}
    bar = header(page)
    expect(bar).to_be_visible(timeout=10000)
    row["closed_geometry"] = bar.evaluate(MEASURE)
    try:
        geometry(bar, width)
        if saved:
            row["values"] = verify_closed_controls(bar, saved, normal=True)
        else:
            expect(button(bar, re.compile("Thirsty, warning"))).to_be_visible()
            expect(button(bar, re.compile("Exhausted, critical"))).to_be_visible()
    except (AssertionError, PlaywrightTimeoutError) as error:
        record_failure(row, "closed layout and controls", error)
    page.screenshot(path=output / f"{scope}-{width}-closed.png", animations="disabled")
    if width in INTERACTION_WIDTHS:
        actions = (calendar_interaction, notification_interaction, settings_interaction) if saved else (condition_interaction, notification_interaction)
        for action in actions:
            try:
                action(page, bar, row, output)
            except (AssertionError, PlaywrightTimeoutError) as error:
                record_failure(row, action.__name__, error)
                page.screenshot(path=output / f"{scope}-{width}-{action.__name__}-failed.png", animations="disabled")
    else:
        notification_interaction(page, bar, row, output)
    return row


def fresh_campaign(page, origin, route, base, classic):
    page.goto(origin, wait_until="domcontentloaded")
    base["register"](page, ACCOUNT)
    page.goto(origin + route, wait_until="domcontentloaded")
    classic["classic_login"](page, ACCOUNT)
    classic["assert_version"](page, 9)
    assert page.evaluate("typeof window.worldOwnerReview === 'undefined'")
    assert not base["snapshot"](page)["slots"]
    # Follow the empty-slot UI without requiring the isolated T0-C2 driver.
    page.get_by_role("region", name="Characters", exact=True).get_by_role(
        "button", name=re.compile(r"^1\s+Empty$", re.I)).press("Enter")
    stages = page.get_by_role("navigation", name="Character creation steps")
    finalize = stages.get_by_role("button", name=re.compile("Finalize$"))
    for _ in range(24):
        if finalize.is_enabled():
            break
        button(page, "Randomize Character").click()
    finalize.click()
    expect(button(page, "Begin Journey")).to_be_enabled()
    button(page, "Begin Journey").click()
    expect(button(page, "Inventory")).to_be_visible(timeout=45000)
    graph = base["snapshot"](page)
    assert len(graph) == 17
    slot, = graph["slots"]
    return graph, json.loads(slot["raw"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origin")
    parser.add_argument("evidence", type=Path)
    args = parser.parse_args()
    origin = urlsplit(args.origin)
    if (origin.scheme != "http" or origin.hostname != "127.0.0.1" or not origin.port
            or origin.path or origin.query or origin.fragment or origin.username or origin.password
            or args.origin != os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")):
        parser.error("Use the registered task-owned strict IPv4 loopback server")
    args.evidence.mkdir(parents=True)
    root = Path(__file__).parent
    base = runpy.run_path(str(root / "first-world-a3b-ui-browser-qa.py"))
    classic = runpy.run_path(str(root / "new-ui-mainline-browser-qa.py"))
    evidence = {"widths": WIDTHS, "interaction_widths": INTERACTION_WIDTHS,
                "condition_authority": "injected warning and critical props on actual component", "observations": []}
    with sync_playwright() as play:
        for route, version in (("/?classicUi=1", "v3"), (CLASSIC_ROUTE, "v2")):
            with TemporaryDirectory(prefix="lineage-t0c3b-") as profile, play.chromium.launch_persistent_context(
                    profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                    viewport={"width": 1440, "height": 1000}) as context:
                page = context.pages[0]
                graph, envelope = fresh_campaign(page, args.origin, route, base, classic)
                assert envelope["snapshotFormatId"] == f"lineage.save_snapshot.{version}"
                if version == "v3":
                    notice = page.get_by_text("Native v3 candidate under review. Default gameplay activation remains held.",
                                              exact=True)
                    expect(notice).to_be_visible()
                    expect(header(page)).to_have_count(0)
                    page.screenshot(path=args.evidence / "native-v3-different-header.png", animations="disabled")
                    evidence["native_v3_route"] = {"format": envelope["snapshotFormatId"], "path": route,
                                                   "database_families": len(graph), "top_status_bar_mounted": False}
                    continue
                assert urlsplit(page.url).path == urlsplit(CLASSIC_ROUTE).path
                evidence["ordinary_authority"] = {"format": envelope["snapshotFormatId"], "database_families": len(graph),
                                                  "path": route, "top_status_bar_mounted": True}
                saved = json.loads(envelope["snapshot"])["playerState"]
                for width in WIDTHS:
                    evidence["observations"].append(run_width(page, width, "ordinary", args.evidence, saved))
                evidence["ordinary_resize"] = resize_open_panel(page, args.evidence, "ordinary")
                assert base["snapshot"](page) == graph, "Disclosure actions changed persisted state"
                fixture = context.new_page()
                fixture.goto(args.origin + TARGET, wait_until="domcontentloaded")
                for width in WIDTHS:
                    evidence["observations"].append(run_width(fixture, width, "injected", args.evidence))
                fixture.goto(args.origin + TARGET + "?long", wait_until="domcontentloaded")
                evidence["injected_long_resize"] = resize_open_panel(fixture, args.evidence, "long", True)
                assert base["snapshot"](page) == graph
    (args.evidence / "results.json").write_text(json.dumps(evidence, indent=2) + "\n", encoding="utf-8")
    failures = [{"scope": row["scope"], "width": row["width"], **failure}
                for row in evidence["observations"] for failure in row.get("failures", [])]
    print(json.dumps({"observations": len(evidence["observations"]), "failures": failures}), flush=True)
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()

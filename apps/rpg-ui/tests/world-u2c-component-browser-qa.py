"""Independent component proof for U2-C. No authentication or World owner calls."""
import json
import os
from pathlib import Path
import re
import sys

from playwright.sync_api import expect, sync_playwright


VIEWS = ["Overview", "Attributes", "Skills", "Equipment", "Inventory", "Condition"]


def button(node, name):
    return node.get_by_role("button", name=name, exact=True)


def region(node, name):
    return node.get_by_role("region", name=name, exact=True)


def rows(node, name):
    return region(node, name).get_by_role("listitem")


def click_view(page, name):
    bar = page.get_by_role("navigation", name="Character sections")
    button(bar, name).press("Enter")
    expect(button(bar, name)).to_have_attribute("aria-current", "page")
    expect(page.get_by_role("heading", name="Character" if name == "Overview" else name,
                            exact=True, level=2)).to_have_count(1)


def inspect(page, group, name, content):
    control = button(group, name)
    control.press("Space")
    detail = region(page, "Item details")
    expect(detail).to_have_count(1)
    expect(control).to_be_focused()
    expect(control).to_have_attribute("aria-expanded", "true")
    assert detail.locator("p").all_inner_texts() == content


def exact_controls(page, names):
    values = page.get_by_role("main").get_by_role("button").evaluate_all(
        "nodes => nodes.map(node => [node.getAttribute('aria-label') ?? node.textContent.trim(), node.disabled])")
    assert sorted(values) == sorted([[name, False] for name in names]), values


def capture(page, label):
    if output := os.environ.get("U2C_SCREENSHOTS"):
        page.screenshot(path=str(Path(output) / f"{label}.png"), full_page=True)


def check(page, origin):
    errors, mutations = [], []
    page.on("pageerror", lambda event: errors.append(str(event)))
    page.on("console", lambda event: errors.append(event.text)
            if event.type == "error" or "same key" in event.text else None)
    page.on("request", lambda request: mutations.append(request.url) if request.method != "GET" else None)
    page.goto(origin + "/.u2c-character-component.html")
    expect(page.locator("body")).to_have_attribute("data-validated", "true", timeout=30000)
    original = page.evaluate("window.u2cFixtureSnapshot()")
    assert page.evaluate("indexedDB.databases()") == []

    overview = region(page, "Character identity")
    expect(overview).to_contain_text("Human · Local")
    assert rows(page, "Skills").all_inner_texts() == [
        "Civic Lore · Rank 55", "Spotting · Rank 25", "Unknown skill · Rank 25"
    ]
    click_view(page, "Attributes")
    attributes = page.get_by_label("Recorded attributes")
    names = ["Strength", "Dexterity", "Agility", "Constitution", "Vitality", "Intelligence", "Wisdom", "Spirit", "Charisma"]
    assert attributes.locator("dt").all_inner_texts() == names
    raw_attributes = json.loads(original)["playerState"]["attributes"]
    keys = ["STR", "DEX", "AGI", "CON", "VIT", "INT", "WIS", "SPT", "CHA"]
    assert attributes.locator("dd").all_inner_texts() == [str(raw_attributes[key]) for key in keys]
    click_view(page, "Skills")
    skills = rows(page, "Recorded skills")
    assert skills.nth(0).locator("p").all_inner_texts() == [
        "Spotting · Rank 25 · Trained", "Resource Progression", "Current band · Familiar",
        "Unlocked bands · Clumsy, Familiar", "Breakthrough progress · 0", "Last breakthrough rank · 0"
    ]
    assert skills.nth(1).locator("p").all_inner_texts() == ["Unknown skill · Rank 25 · Innate"]
    assert skills.nth(2).locator("p").all_inner_texts() == ["Civic Lore · Rank 55 · Trained"]
    exact_controls(page, VIEWS)

    click_view(page, "Equipment")
    equipment = region(page, "Equipment positions")
    slot_rows = rows(page, "Equipment positions")
    positions = slot_rows.locator(":scope > p:first-child").all_inner_texts()
    parts = ["Head", "Shoulder", "Chest", "Arm", "Hand", "Waist", "Leg", "Foot"]
    assert positions == ["Equipment · Left-hand weapon", "Equipment · Right-hand weapon",
        *(f"Equipment · {part} armor" for part in parts), "Equipment · Back",
        *(f"Clothing · {part}" for part in [*parts, "Back"]),
        *(f"Accessory · {part}" for part in ("Left ear", "Right ear", "Left eye", "Right eye", "Neck", "Arms", "Waist", "Ankle")),
        *(f"Accessory · {side} ring · Finger {finger}" for side in ("Left", "Right") for finger in range(1, 6))]
    expect(equipment.get_by_text("Unoccupied", exact=True)).to_have_count(36)
    left, right = [f"Inspect Arming Sword · Equipment · {side}-hand weapon" for side in ("Left", "Right")]
    exact_controls(page, [*VIEWS, left, right])
    for label, pos, durability in ((left, positions[0], "31%"), (right, positions[1], "83%"),
                                    (left, positions[0], "31%")):
        inspect(page, equipment, label, ["Arming Sword", pos, durability + " durability"])
        exact_controls(page, [*VIEWS, left, right])
        assert page.evaluate("window.u2cFixtureSnapshot()") == original

    click_view(page, "Inventory")
    expect(region(page, "Item details")).to_have_count(0)
    wallet = region(page, "Wallet")
    assert wallet.locator("dt").all_inner_texts() == ["Gold Crown", "Silver Shard", "Copper Penny"]
    assert wallet.locator("dd").all_inner_texts() == ["0", "231", "123456"]
    gear, stacks = region(page, "Carried gear"), region(page, "Item stacks")
    expect(rows(page, "Carried gear")).to_have_count(5)
    expect(rows(page, "Item stacks")).to_have_count(5)
    for group, item, quantities in ((gear, "Arming Sword", ["20% durability", "74% durability", "64% durability"]),
                                     (stacks, "Bread Loaf", ["Quantity 2", "Quantity 11", "Quantity 3"])):
        for index in (0, 1, 2, 0):
            inspect(page, group, f"Inspect {item} · Trail Pack, item {index + 1}",
                    [item, "Trail Pack", quantities[index]])
            assert page.evaluate("window.u2cFixtureSnapshot()") == original
    assert gear.get_by_text("45% durability", exact=True).count() == 1
    assert stacks.get_by_text("Quantity 5", exact=True).count() == 1

    failures = []
    expected_gear = [*[f"Inspect Arming Sword · Trail Pack, item {n}" for n in (1, 2, 3)],
                     "Inspect Arming Sword · Field Satchel (1/2)", "Inspect Arming Sword · Overflow"]
    expected_stacks = [*[f"Inspect Bread Loaf · Trail Pack, item {n}" for n in (1, 2, 3)],
                       "Inspect Bread Loaf · Field Satchel (1/2)", "Inspect Bread Loaf · Overflow"]
    try:
        exact_controls(page, [*VIEWS, *expected_gear, *expected_stacks])
    except AssertionError as caught:
        failures.append({"gate": "exact inventory and accessible container names",
                         "expected": [*expected_gear, *expected_stacks], "actual": caught.args[0]})
    inventory_names = [group.get_by_role("button").nth(3).get_attribute("aria-label") for group in (gear, stacks)]
    details = []
    for group in (gear, stacks):
        group.get_by_role("button").nth(3).press("Enter")
        detail = region(page, "Item details")
        expect(detail).to_have_count(1)
        details.append(detail.locator("p").all_inner_texts())
    expected_details = [["Arming Sword", "Field Satchel (1/2)", "53% durability"],
                        ["Bread Loaf", "Field Satchel (1/2)", "Quantity 13"]]
    if details != expected_details:
        failures.append({"gate": "retained bag label in selected detail", "expected": expected_details, "actual": details})
    print("OBSERVED inventory label", json.dumps({"buttons": inventory_names, "details": details}))
    capture(page, "u2c-fixture-inventory")

    click_view(page, "Condition")
    assert rows(page, "Traits").all_inner_texts() == ["Adaptable · Lineage", "Unknown trait · Supernatural"]
    expected_effects = ["Hand To Hand Weapon Effects", "Bind", "Stagger", "Survey Watch (1/2)", "Unknown effect"]
    effects = rows(page, "Effects").all_inner_texts()
    if effects != expected_effects:
        failures.append({"gate": "exact effect labels", "expected": expected_effects, "actual": effects})
    expected_modifiers = ["Survey Watch (1/2) · Expires at tick 12", "Sailor's Rest",
                          "Unknown resource modifier · Expires at tick 0"]
    modifiers = rows(page, "Resource modifiers").all_inner_texts()
    if modifiers != expected_modifiers:
        failures.append({"gate": "exact modifier labels", "expected": expected_modifiers, "actual": modifiers})
    print("OBSERVED condition", json.dumps({"effects": effects, "modifiers": modifiers}))
    exact_controls(page, VIEWS)
    capture(page, "u2c-fixture-condition")
    for _ in range(2):
        click_view(page, "Equipment")
        expect(region(page, "Item details")).to_have_count(0)
        click_view(page, "Overview")
    assert page.evaluate("window.u2cFixtureSnapshot()") == original
    assert page.evaluate("indexedDB.databases()") == []
    assert not re.search(r"(?:gear|bag|skill|trait|modifier|effect)\.u2c\.", page.get_by_role("main").aria_snapshot())
    print("PASS validated frozen fixture, exact duplicate rows and keyboard selection, 38 positions, wallet, progression, no account data")

    page.goto(origin + "/.u2c-character-component.html?empty")
    expect(page.locator("body")).to_have_attribute("data-validated", "true")
    expect(region(page, "Character identity")).not_to_contain_text("Local")
    click_view(page, "Condition")
    for name, text in (("Traits", "No recorded traits."), ("Effects", "No recorded effects."),
                       ("Resource modifiers", "No recorded resource modifiers.")):
        expect(region(page, name)).to_contain_text(text)
    assert not errors and not mutations, (errors, mutations)
    print("PASS absent metadata, corrupt physical witness refused, no browser errors or owner writes")
    if failures:
        raise AssertionError(json.dumps(failures, ensure_ascii=False))


if __name__ == "__main__":
    endpoint, = sys.argv[1:]
    assert endpoint == os.environ["LINEAGE_TASK_OWNED_ORIGIN"] and endpoint.startswith("http://127.0.0.1:")
    with sync_playwright() as playwright:
        with playwright.chromium.launch(executable_path=os.environ["CHROMIUM_EXECUTABLE"]) as browser:
            check(browser.new_page(viewport={"width": 768, "height": 980}), endpoint)

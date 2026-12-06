"""Direct Character inspection assertions shared by the ordinary World regressions."""
from collections import Counter
import json
from pathlib import Path

from playwright.sync_api import expect


SECTIONS = ("Overview", "Attributes", "Skills", "Equipment", "Inventory", "Condition")
CONTENT = Path(__file__).resolve().parents[3] / "packages" / "content" / "base"


def catalog(path):
    return {record["id"]: record["name"] for record in json.loads(
        (CONTENT / path).read_text(encoding="utf-8-sig"))["records"]}


ITEM_NAMES = catalog("items/items.json")
SKILL_NAMES = catalog("player/skills.json")
BACKSTORIES = catalog("player/backstories.json")
ATTRIBUTES = tuple(zip(("STR", "DEX", "AGI", "CON", "VIT", "INT", "WIS", "SPT", "CHA"),
                       ("Strength", "Dexterity", "Agility", "Constitution", "Vitality",
                        "Intelligence", "Wisdom", "Spirit", "Charisma")))
ARMOR = ("Head", "Shoulder", "Chest", "Arm", "Hand", "Waist", "Leg", "Foot")
ACCESSORIES = ("Left ear", "Right ear", "Left eye", "Right eye", "Neck", "Arms", "Waist", "Ankle")
POSITIONS = ["Equipment · Left-hand weapon", "Equipment · Right-hand weapon",
             *(f"Equipment · {part} armor" for part in ARMOR), "Equipment · Back",
             *(f"Clothing · {part}" for part in (*ARMOR, "Back")),
             *(f"Accessory · {part}" for part in ACCESSORIES),
             *(f"Accessory · {side} ring · Finger {finger}"
               for side in ("Left", "Right") for finger in range(1, 6))]
SLOT_KEYS = ["slot.equipment.weapon.left", "slot.equipment.weapon.right",
             *(f"slot.equipment.armor.{part.lower()}" for part in ARMOR), "slot.equipment.back",
             *(f"slot.clothing.{part.lower()}" for part in (*ARMOR, "Back")),
             "slot.accessory.ear.left", "slot.accessory.ear.right", "slot.accessory.eye.left",
             "slot.accessory.eye.right", "slot.accessory.neck", "slot.accessory.arms",
             "slot.accessory.waist", "slot.accessory.ankle",
             *(f"slot.accessory.ring.{side}.{finger}"
               for side in ("left", "right") for finger in range(1, 6))]
SLOT_LABELS = dict(zip(SLOT_KEYS, POSITIONS))


def button(scope, name):
    return scope.get_by_role("button", name=name, exact=True)


def region(scope, name):
    return scope.get_by_role("region", name=name, exact=True)


def activate(scope, name, key="Enter"):
    control = button(scope, name)
    expect(control).to_be_enabled()
    control.press(key)


def exact_buttons(scope, names):
    found = scope.get_by_role("button").evaluate_all("""nodes => nodes.map(node => [
        (node.getAttribute('aria-label') || node.textContent).trim(), node.matches(':disabled')])""")
    assert sorted(found) == sorted([[name, False] for name in names]), found


def shell_navigation(page):
    rail = page.get_by_role("navigation", name="Gameplay destinations")
    exact_buttons(rail, ("Character", "World", "Quests"))
    expect(button(page.locator("header"), "Open Inventory")).to_be_in_viewport()
    expect(button(rail, "Open Inventory")).to_have_count(0)
    return rail


def section(page, label):
    pane = page.get_by_role("main", name="World Character")
    expect(pane.get_by_role("heading", name="Character" if label == "Overview" else label,
                            exact=True, level=2)).to_be_focused()
    navigation = pane.get_by_role("navigation", name="Character sections")
    expect(button(navigation, label)).to_have_attribute("aria-current", "page")
    expect(button(shell_navigation(page), "Character")).to_have_attribute("aria-current", "page")
    expect(button(page, "Save")).to_have_count(1)
    expect(button(page, "Save")).to_be_in_viewport()
    return pane, navigation


def attributes(pane, player):
    actual = pane.get_by_label("Recorded attributes").locator("div").all_inner_texts()
    assert [row.splitlines() for row in actual] == [
        [label, str(player["attributes"][key])] for key, label in ATTRIBUTES
    ], actual


def item_view(item, location):
    name = ITEM_NAMES[item["itemId"]]
    text = f'{int(item["durability"] * 100 + 0.5)}% durability' if "durability" in item else f'Quantity {item["quantity"]}'
    return name, location, text


def inspection_names(items):
    counts = Counter((name, location) for name, location, _ in items)
    seen = Counter()
    labels = []
    for name, location, _ in items:
        group = name, location
        seen[group] += 1
        suffix = f", item {seen[group]}" if counts[group] > 1 else ""
        labels.append(f"Inspect {name} · {location}{suffix}")
    return labels


def inspect_one(pane, names, item):
    control = button(pane, names[0])
    control.press("Space")
    expect(control).to_have_attribute("aria-expanded", "true")
    detail = region(pane, "Item details")
    expect(detail).to_be_visible()
    for value in item:
        expect(detail).to_contain_text(value)
    control.press("Enter")
    expect(control).to_be_focused()
    expect(detail).to_have_count(0)


def identity_free(pane, player):
    text = pane.evaluate("""node => [node.innerText, ...Array.from(
        node.querySelectorAll('[aria-label]'), child => child.getAttribute('aria-label'))].join(' ')""")
    identifiers = ([item["itemInstanceId"] for item in player["gear"]["instances"]] +
                   [item["id"] for item in player["skills"] + player["traits"]] +
                   [bag["id"] for bag in player["inventory"]["bags"]])
    assert all(identifier not in text for identifier in identifiers), text


def browse_character(page, player, visit=lambda: None, *, check_inspection=True):
    rail = shell_navigation(page)
    activate(rail, "Character", "Space")
    pane, nav = section(page, "Overview")
    visit()
    identity = region(pane, "Character identity")
    expect(identity).to_contain_text(player["coreData"]["playerName"])
    expect(identity).to_contain_text(player["originProfile"]["lineageLabel"])
    if player["coreData"].get("backstoryId"):
        expect(identity).to_contain_text(BACKSTORIES[player["coreData"]["backstoryId"]])
    attributes(pane, player)
    worn = {item["location"]["slotId"]: item for item in player["gear"]["instances"]
            if item["location"]["kind"] == "worn"}
    worn_items = [item_view(worn[key], SLOT_LABELS[key]) for key in SLOT_KEYS if key in worn]
    worn_labels = inspection_names(worn_items)
    overview_buttons = [*SECTIONS, "View attributes", "View skills", "View equipment", "View condition", *worn_labels]
    exact_buttons(pane, overview_buttons)
    if check_inspection and worn_items:
        inspect_one(pane, worn_labels, worn_items[0])
        exact_buttons(pane, overview_buttons)
    leading = sorted(player["skills"], key=lambda skill: -skill["rank"])[:3]
    assert region(pane, "Skills").get_by_role("listitem").all_inner_texts() == [
        f'{SKILL_NAMES.get(skill["id"], "Unknown skill")} · Rank {skill["rank"]}' for skill in leading]
    identity_free(pane, player)

    for label in SECTIONS[1:]:
        activate(nav, label)
        pane, nav = section(page, label)
        visit()
        expected = list(SECTIONS)
        if label == "Attributes":
            attributes(pane, player)
        elif label == "Skills":
            skills = region(pane, "Recorded skills").get_by_role("listitem").all()
            assert len(skills) == len(player["skills"])
            for row, skill in zip(skills, player["skills"]):
                name = SKILL_NAMES.get(skill["id"], "Unknown skill")
                expect(row).to_contain_text(f'{name} · Rank {skill["rank"]} · {skill["source"].title()}')
        elif label == "Equipment":
            rows = region(pane, "Equipment positions").get_by_role("listitem").all()
            assert len(rows) == len(POSITIONS) == 38
            for row, key, description in zip(rows, SLOT_KEYS, POSITIONS):
                expect(row.locator("p").first).to_have_text(description)
                if key not in worn:
                    expect(row.get_by_text("Unoccupied", exact=True)).to_have_count(1)
                else:
                    name, _, amount = item_view(worn[key], description)
                    expect(button(row, f"Inspect {name} · {description}")).to_have_count(1)
                    expect(row.get_by_text(amount, exact=True)).to_have_count(1)
            expected.extend(worn_labels)
            if check_inspection and worn_items:
                inspect_one(pane, worn_labels, worn_items[0])
        elif label == "Inventory":
            expected.extend(verify_inventory(pane, player, check_inspection))
        else:
            for name in ("Traits", "Effects", "Resource modifiers"):
                expect(region(pane, name)).to_be_visible()
        exact_buttons(pane, expected)
        identity_free(pane, player)

    activate(nav, "Overview", "Space")
    section(page, "Overview")
    visit()
    activate(page.locator("header"), "Open Inventory", "Space")
    pane, _ = section(page, "Inventory")
    visit()
    exact_buttons(pane, [*SECTIONS, *verify_inventory(pane, player, False)])


def verify_inventory(pane, player, check_inspection):
    wallet = region(pane, "Wallet")
    assert wallet.locator("dl > div").all_inner_texts() == [
        f'{label}\n{player["currency"][key]}' for key, label in
        (("gold", "Gold Crown"), ("silver", "Silver Shard"), ("copper", "Copper Penny"))
    ]
    bags = {bag["id"]: bag["label"] for bag in player["inventory"]["bags"]}
    gear = [item_view(item, bags[item["location"]["bagId"]] if item["location"]["kind"] == "bag" else "Overflow")
            for item in player["gear"]["instances"] if item["location"]["kind"] != "worn"]
    stacks = [item_view(item, bag["label"]) for bag in player["inventory"]["bags"] for item in bag["stacks"]]
    stacks += [item_view(item, "Overflow") for item in player["inventory"]["overflow"]]
    expected = []
    for title, items in (("Carried gear", gear), ("Item stacks", stacks)):
        group = region(pane, title)
        labels = inspection_names(items)
        rows = group.get_by_role("listitem").all()
        assert len(rows) == len(items)
        for row, label, (_, location, amount) in zip(rows, labels, items):
            expect(button(row, label)).to_have_count(1)
            expect(row.locator("p").first).to_contain_text(location)
            expect(row.get_by_text(amount, exact=True)).to_have_count(1)
        if check_inspection and items:
            inspect_one(group, labels, items[0])
        expected.extend(labels)
    return expected

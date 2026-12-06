"""Ordinary U2-C proof using only pre-U1 account/creator and IndexedDB read fixtures."""
import json
import os
from pathlib import Path
import re
import runpy
import sys
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright


setup = runpy.run_path(str(Path(__file__).with_name("first-world-a3b-ui-browser-qa.py")))
graph = setup["snapshot"]
CATALOG = Path(__file__).resolve().parents[3] / "packages" / "content" / "base"


def catalog(path):
    return {row["id"]: row for row in json.loads((CATALOG / path).read_text(encoding="utf-8-sig"))["records"]}


ITEMS = catalog("items/items.json")
SKILLS = catalog("player/skills.json")
TRAITS = catalog("player/traits.json")
TRACKS = catalog("player/progression_tracks.json")
BACKSTORIES = catalog("player/backstories.json")
EFFECTS = catalog("player/skill_effects.json") | catalog("game/combat_health_vocabulary.json")
EFFECT_LABELS = {entry["name"]: entry["name"] for entry in EFFECTS.values()}
EFFECT_LABELS.update({key: entry["name"] for key, entry in EFFECTS.items()})
EFFECT_LABELS.update({entry["slug"]: entry["name"] for entry in EFFECTS.values() if "slug" in entry})

ACCOUNT = "Independent U2C Character"
NAME = "AriandelNorthwindHarborward Merriven"
SECTIONS = ["Overview", "Attributes", "Skills", "Equipment", "Inventory", "Condition"]
VIEWPORTS = [(1280,850), (768,980), (375,667), (320,700), (844,390), (640,425)]
BODY_POSITIONS = ["Head", "Shoulder", "Chest", "Arm", "Hand", "Waist", "Leg", "Foot"]
EXTRA_POSITIONS = {"ear.left":"Left ear", "ear.right":"Right ear", "eye.left":"Left eye", "eye.right":"Right eye",
                   "neck":"Neck", "arms":"Arms", "waist":"Waist", "ankle":"Ankle"}
POSITIONS = dict([
    ("slot.equipment.weapon.left", "Equipment · Left-hand weapon"),
    ("slot.equipment.weapon.right", "Equipment · Right-hand weapon"),
    *((f"slot.equipment.armor.{part.lower()}", f"Equipment · {part} armor") for part in BODY_POSITIONS),
    ("slot.equipment.back", "Equipment · Back"),
    *((f"slot.clothing.{part.lower()}", f"Clothing · {part}") for part in BODY_POSITIONS + ["Back"]),
    *((f"slot.accessory.{key}", f"Accessory · {label}") for key, label in EXTRA_POSITIONS.items()),
    *((f"slot.accessory.ring.{side.lower()}.{n}", f"Accessory · {side} ring · Finger {n}")
      for side in ("Left", "Right") for n in range(1,6))
])
ATTRIBUTE_NAMES = dict(zip(["STR","DEX","AGI","CON","VIT","INT","WIS","SPT","CHA"],
    ["Strength","Dexterity","Agility","Constitution","Vitality","Intelligence","Wisdom","Spirit","Charisma"]))
TRACE = """async () => {
  const {CleanEpochAccountStore} = await import('/src/game-shell/cleanEpochAccountStore.ts');
  const {CampaignIndexedDbStore} = await import('/src/game-shell/campaignIndexedDbStore.ts');
  const trace = window.u2cTrace = {previews: [], saves: [], fault: '', committed: false};
  for (const [name, log] of [['previewWorldProgress', 'previews'], ['saveWorldProgress', 'saves']]) {
    const owner = CleanEpochAccountStore.prototype;
    const call = owner[name];
    owner[name] = function(auth, scope, request) {
      trace[log].push(structuredClone({scope, request}));
      return call.call(this, auth, scope, request);
    };
  }
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function(value, ...args) {
    if (this.name === 'worldPlayableHeadsV9' && value?.version === 2 && value.progress) {
      if (trace.fault === 'abort') {
        trace.fault = '';
        this.transaction.abort();
        throw new DOMException('U2C acceptance transaction abort', 'AbortError');
      }
      if (trace.fault === 'lost') {
        this.transaction.addEventListener('complete', () => { trace.committed = true; }, {once: true});
      }
    }
    return put.apply(this, [value, ...args]);
  };
  for (const [klass, name] of [[CleanEpochAccountStore, 'readWorldFounder'], [CampaignIndexedDbStore, 'read']]) {
    const read = klass.prototype[name];
    klass.prototype[name] = function(...args) {
      if (trace.fault === 'lost' && trace.committed) return Promise.reject(new Error('U2C acknowledgement lost'));
      return read.apply(this, args);
    };
  }
}"""


def button(node, name):
    return node.get_by_role("button", name=name, exact=True)


def press(node, name, key="Enter"):
    handle = button(node, name)
    expect(handle).to_be_enabled(timeout=30000)
    handle.press(key)


def region(node, name):
    return node.get_by_role("region", name=name, exact=True)


def open_character(page):
    press(page, NAME)
    press(page, "Continue")
    expect(page.get_by_role("heading", name="Current situation", exact=True)).to_be_visible(timeout=60000)


def reopen(page, origin):
    page.goto(origin, wait_until="domcontentloaded")
    setup["sign_in"](page, ACCOUNT)
    setup["library"](page)
    press(page, "Open World")
    open_character(page)


def found(page, origin):
    page.goto(origin, wait_until="domcontentloaded")
    setup["register"](page, ACCOUNT)
    setup["library"](page)
    setup["creator"](page, ACCOUNT + " World").click()
    press(page, "Open World")
    press(page, "Create Character")
    press(page, "Next from Human")
    first, last = NAME.split()
    page.get_by_label("First name", exact=True).fill(first)
    page.get_by_label("Last name", exact=True).fill(last)
    page.get_by_role("group", name=re.compile(r"^Eyes? color options")).get_by_role("button").last.click()
    press(page, "Next")
    for kind, place in [("Continent","The Myridian Chain"), ("Region","Starfall Isle"), ("Settlement","Starfall Port")]:
        press(page.get_by_role("group", name=kind + " selections"), place)
        press(page, "Next")
    page.get_by_role("button", name=re.compile("Journey.s End")).click()
    press(page, "Next")
    press(page, "Read Opening")
    press(page, "Survey the town approach")
    press(page, "Create Character")
    open_character(page)


def retained(database):
    head, = database["worldPlayableHeadsV9"]
    slot, = database["slots"]
    envelope = json.loads(slot["raw"])
    campaign = json.loads(envelope["snapshot"])
    assert head["revision"] == envelope["headRevision"]
    assert head["intent"]["attempt"]["slotId"] == "slot-1"
    assert head["clock"]["elapsedWorldSeconds"] == campaign["clock"]["tick"] * 3600
    return head, envelope, campaign


def accessible_controls(pane, names):
    actual = pane.get_by_role("button").evaluate_all(
        "nodes => nodes.map(node => [node.getAttribute('aria-label') || node.innerText.trim(), node.disabled])")
    assert sorted(actual) == sorted([[name, False] for name in names]), actual


def inspected(pane, row, label, expected):
    item = button(row, label)
    item.press("Space")
    expect(item).to_be_focused()
    expect(item).to_have_attribute("aria-expanded", "true")
    detail = region(pane, "Item details")
    expect(detail).to_have_count(1)
    assert detail.locator("p").all_inner_texts() == expected
    item.press("Enter")
    expect(detail).to_have_count(0)
    expect(item).to_be_focused()


def gear_specs(records, location):
    return [(ITEMS[item["itemId"]]["name"], location(item),
             f'{int(item["durability"] * 100 + 0.5)}% durability') for item in records]


def inspect_records(pane, area, records, inspect=True):
    container = region(pane, area)
    rows = container.get_by_role("listitem")
    expect(rows).to_have_count(len(records))
    counts = {}
    labels = []
    for idx, (name, location, amount) in enumerate(records):
        group = name, location
        counts[group] = counts.get(group, 0) + 1
        ordinal = f", item {counts[group]}" if sum(row[:2] == group for row in records) > 1 else ""
        label = f"Inspect {name} · {location}{ordinal}"
        labels.append(label)
        expect(rows.nth(idx)).to_contain_text(amount)
        expect(button(rows.nth(idx), label)).to_have_count(1)
        if inspect:
            inspected(pane, rows.nth(idx), label, [name, location, amount])
    return labels


def rows_for_skills(player, rank_only=False):
    records = sorted(player["skills"], key=lambda skill: -skill["rank"])[:3] if rank_only else player["skills"]
    result = []
    for entry in records:
        title = SKILLS.get(entry["id"], {"name":"Unknown skill"})["name"]
        row = [f'{title} · Rank {entry["rank"]}' + ("" if rank_only else " · " + entry["source"].title())]
        if not rank_only and (progress := entry.get("progression")):
            track_id = progress.get("progressionTrackId")
            track = TRACKS.get(track_id)
            if track_id:
                row.append(track["name"] if track else "Unknown progression track")
            bands = {band["id"]: band["label"] for band in track["bands"]} if track else {}
            if band := progress.get("currentBandId"):
                row.append("Current band · " + bands.get(band, "Unknown band"))
            if unlocked := progress["unlockedBandIds"]:
                row.append("Unlocked bands · " + ", ".join(bands.get(band, "Unknown band") for band in unlocked))
            row.append(f'Breakthrough progress · {progress["breakthroughProgress"]}')
            if progress.get("lastBreakthroughRank") is not None:
                row.append(f'Last breakthrough rank · {progress["lastBreakthroughRank"]}')
        result.append(row)
    return result


def capture(page, name):
    if output := os.environ.get("U2C_SCREENSHOTS"):
        page.screenshot(path=str(Path(output) / f"{name}.png"))


def verify_view(page, view, player, *, inspect, pending):
    pane = page.get_by_role("main", name="World Character")
    primary = page.get_by_role("navigation", name="Gameplay destinations")
    expect(button(primary, "Character")).to_have_attribute("aria-current","page")
    heading = pane.get_by_role("heading", name="Character" if view == "Overview" else view, exact=True, level=2)
    expect(heading).to_be_focused()
    expect(heading).to_have_count(1)
    nav = pane.get_by_role("navigation", name="Character sections")
    expect(button(nav, view)).to_have_attribute("aria-current","page")
    assert pane.evaluate("n => n.scrollWidth <= n.clientWidth && getComputedStyle(n).overflowY === 'visible'")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for name in ("Save", "Open Inventory", "Back to World Characters"):
        expect(button(page, name)).to_have_count(1)
        expect(button(page, name)).to_be_in_viewport()
    preview = region(page, "Action preview")
    expect(preview).to_have_count(int(pending is not None))
    if pending:
        expect(preview).to_contain_text(pending)
        expect(pane).not_to_contain_text("Projected wallet:")
    expected = list(SECTIONS)
    worn = {entry["location"]["slotId"]: entry for entry in player["gear"]["instances"]
            if entry["location"]["kind"] == "worn"}
    if view in ("Overview", "Attributes"):
        dl = pane.get_by_label("Recorded attributes")
        assert dl.locator("dt").all_inner_texts() == list(ATTRIBUTE_NAMES.values())
        assert dl.locator("dd").all_inner_texts() == [str(player["attributes"][key]) for key in ATTRIBUTE_NAMES]
    if view == "Overview":
        identity = region(pane,"Character identity")
        expect(identity).to_contain_text(player["coreData"]["playerName"])
        expect(identity).to_contain_text(player["originProfile"]["lineageLabel"])
        if backstory := player["coreData"].get("backstoryId"):
            expect(identity).to_contain_text(BACKSTORIES[backstory]["name"])
        actual = region(pane,"Skills").get_by_role("listitem").all_inner_texts()
        assert actual == [entry[0] for entry in rows_for_skills(player, rank_only=True)]
        expected += ["View attributes","View skills","View equipment","View condition"]
        expected += inspect_records(pane, "Equipment",
            gear_specs([worn[key] for key in POSITIONS if key in worn],
                       lambda item: POSITIONS[item["location"]["slotId"]]), inspect)
    if view == "Skills":
        items = region(pane,"Recorded skills").get_by_role("listitem")
        assert [row.locator("p").all_inner_texts() for row in items.all()] == rows_for_skills(player)
    if view == "Equipment":
        slots = region(pane, "Equipment positions").get_by_role("listitem")
        assert slots.locator(":scope > p:first-child").all_inner_texts() == list(POSITIONS.values())
        expect(region(pane,"Equipment positions").get_by_text("Unoccupied", exact=True)).to_have_count(38-len(worn))
        for index, (key, pos) in enumerate(POSITIONS.items()):
            if key in worn:
                (name, location, amount), = gear_specs([worn[key]], lambda _: pos)
                label = f"Inspect {name} · {location}"
                expected.append(label)
                if inspect:
                    inspected(pane, slots.nth(index), label, [name, location, amount])
            else:
                expect(slots.nth(index).get_by_text("Unoccupied",exact=True)).to_have_count(1)
    if view == "Inventory":
        items = player["inventory"]
        bags = {bag["id"]: bag["label"] for bag in items["bags"]}
        wallet = region(pane,"Wallet")
        assert wallet.locator("dt").all_inner_texts() == ["Gold Crown","Silver Shard","Copper Penny"]
        assert wallet.locator("dd").all_inner_texts() == [str(player["currency"][key]) for key in ("gold","silver","copper")]
        gear = [entry for entry in player["gear"]["instances"] if entry["location"]["kind"] != "worn"]
        expected += inspect_records(pane, "Carried gear", gear_specs(gear,
            lambda item: bags[item["location"]["bagId"]] if item["location"]["kind"] == "bag" else "Overflow"), inspect)
        stacks = [(ITEMS[s["itemId"]]["name"], box["label"], f'Quantity {s["quantity"]}')
                  for box in [*items["bags"], {"label":"Overflow","stacks":items["overflow"]}] for s in box["stacks"]]
        expected += inspect_records(pane, "Item stacks", stacks, inspect)
    if view == "Condition":
        def verify(name, values, empty):
            content = region(pane, name)
            assert content.get_by_role("listitem").all_inner_texts() == values
            if not values:
                expect(content).to_contain_text(empty)
        modifiers = player["resourceRuntime"]["modifiers"]
        modifiers_by_id = {entry["id"]: entry["label"] for entry in modifiers}
        verify("Traits", [f'{TRAITS.get(row["id"], {"name":"Unknown trait"})["name"]} · {row["source"].title()}'
                          for row in player["traits"]], "No recorded traits.")
        verify("Effects", [EFFECT_LABELS.get(effect, modifiers_by_id.get(effect, "Unknown effect"))
                           for effect in player["activeEffects"]], "No recorded effects.")
        verify("Resource modifiers", [row["label"] + (f' · Expires at tick {row["expiresAtTick"]}'
            if row.get("expiresAtTick") is not None else "") for row in modifiers], "No recorded resource modifiers.")
    accessible_controls(pane, expected)
    snapshot = pane.aria_snapshot()
    ids = [row["itemInstanceId"] for row in player["gear"]["instances"]]
    ids += [row["id"] for row in player["skills"] + player["traits"] + player["inventory"]["bags"]]
    assert all(id not in snapshot for id in ids)
    return nav


def traverse(page, player, *, pending=None, inspect=True):
    press(page, "Home")
    primary = page.get_by_role("navigation", name="Gameplay destinations")
    expect(primary.get_by_role("button")).to_have_text(["Character","World","Quests"])
    press(page, "Open Inventory", "Space")
    verify_view(page, "Inventory", player, inspect=inspect, pending=pending)
    press(primary, "Character", "Space")
    nav = verify_view(page, "Overview", player, inspect=inspect, pending=pending)
    for index, label in enumerate(["Attributes","Skills","Equipment","Condition"]):
        if index == 0:
            press(page, "View attributes")
        else:
            press(nav, label)
        nav = verify_view(page, label, player, inspect=inspect, pending=pending)
    press(nav, "Inventory")
    verify_view(page, "Inventory", player, inspect=inspect, pending=pending)


def stage(page, title, *, topic=None, travel=False):
    if topic:
        press(page, "Quests")
        press(page, "Home")
        office = page.get_by_role("article", name="Harbormaster's Office")
        press(office, "Speak with Duty Harbormaster")
        press(office, topic)
        press(office, title)
    else:
        press(page, "World" if travel else "Home")
        press(page, title)
    expect(button(page, "Save")).to_be_enabled(timeout=30000)


def exercise(page, before, title, detail, *, topic=None, travel=False, fault=None, discard=False):
    old_head, old_slot, previous = retained(before)
    stage(page, title, topic=topic, travel=travel)
    trace = page.evaluate("structuredClone(window.u2cTrace)")
    request = trace["previews"][-1]
    assert request["request"]["artifactId"] == old_slot["artifactId"]
    assert request["request"]["sourcePublicationId"] == old_slot["publicationId"]
    traverse(page, previous["playerState"], pending=detail)
    assert page.evaluate("window.u2cTrace") == trace and graph(page) == before
    if discard:
        page.once("dialog", lambda dialog: dialog.accept())
        press(page,"Back to World Characters")
        open_character(page)
        assert graph(page) == before
        stage(page,title,topic=topic,travel=travel)
        request = page.evaluate("window.u2cTrace.previews.at(-1)")
        traverse(page, previous["playerState"], pending=detail)
    if fault == "lost":
        region(page, "Action preview").scroll_into_view_if_needed()
        capture(page, "u2c-ordinary-pending-report")
    if fault:
        page.evaluate("(fault) => Object.assign(window.u2cTrace,{fault,committed:false,saves:[]})",fault)
        press(page,"Save")
        message = "Retry the same Save" if fault == "abort" else "U2C acknowledgement lost"
        expect(page.get_by_role("alert")).to_contain_text(message, timeout=45000)
        interim = graph(page)
        if fault == "abort":
            assert interim == before
        else:
            assert retained(interim)[0]["progress"]["publicationId"] == request["request"]["publicationId"]
        page.evaluate("window.u2cTrace.fault=''")
        traverse(page, previous["playerState"], pending=detail)
        assert graph(page) == interim
    press(page, "Save")
    expect(button(page,"Save")).to_be_disabled(timeout=45000)
    expect(region(page,"Action preview")).to_have_count(0)
    current = graph(page)
    head, envelope, campaign = retained(current)
    assert head["revision"] == old_head["revision"] + 1 and head["intent"] == old_head["intent"]
    assert head["progress"]["publicationId"] == request["request"]["publicationId"] == envelope["publicationId"]
    assert head["progress"]["artifactId"] == envelope["artifactId"]
    if fault:
        assert page.evaluate("window.u2cTrace.saves") == [request, request]
        if fault == "lost":
            assert current == interim
    after = campaign["playerState"]
    for field in ("coreData","attributes","traits","gear","inventory"):
        assert after[field] == previous["playerState"][field], field
    old_skills = {row["id"]: row for row in previous["playerState"]["skills"]}
    expected_wallet = dict(previous["playerState"]["currency"])
    if title == "Advance Ashen Reef survey shift":
        result = campaign["nativeSurvey"]["results"][-1]["material"]["skill"]
        key = result["skillId"]
        entry = old_skills.get(key, {"id":key})
        assert result["rankBefore"] == entry.get("rank",0)
        assert result["appliedDelta"] in (0,1)
        assert result["rankAfter"] == result["rankBefore"] + result["appliedDelta"]
        if result["appliedDelta"]:
            old_skills[key] = {**entry,"rank":result["rankAfter"],"source":"trained"}
    elif title == "Complete assigned work and report":
        expected_wallet["copper"] += 9
        assert head["clock"]["elapsedWorldSeconds"] == old_head["clock"]["elapsedWorldSeconds"] + 3600
        assert after["progression"] == previous["playerState"]["progression"]
    elif title.startswith("Submit Soundings"):
        expected_wallet["gold"] += 5
    assert {row["id"]:row for row in after["skills"]} == old_skills
    assert after["currency"] == expected_wallet
    print("PASS " + json.dumps({"action":title, "revision":head["revision"], "publication":envelope["publicationId"],
                                "artifact":envelope["artifactId"],"wallet":after["currency"]}))
    return current


def run(chromium, origin):
    def launch(path):
        return chromium.launch_persistent_context(path, executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                                                  viewport={"width":1280,"height":850})
    with TemporaryDirectory(prefix="lineage-u2c-ordinary-") as directory:
        with launch(directory) as context:
            page = context.pages[0]
            errors = []
            page.on("pageerror", lambda event: errors.append(str(event)))
            page.on("console", lambda event: errors.append(event.text) if "same key" in event.text else None)
            found(page,origin)
            start = graph(page)
            player = retained(start)[2]["playerState"]
            assert player["currency"] == {"gold":16,"silver":8,"copper":0}
            for theme in ("dark","light"):
                page.evaluate("(theme) => localStorage.setItem('cataclysm-rpg.theme-mode',theme)",theme)
                reopen(page,origin)
                expect(page.locator("html")).to_have_attribute("data-theme",theme)
                for width,height in VIEWPORTS:
                    page.set_viewport_size({"width":width,"height":height})
                    press(page,"Home")
                    traverse(page,player,inspect=width in (320,844))
                    if width in (320,844): capture(page,f"u2c-ordinary-inventory-{theme}-{width}")
                    for domain in ("World","Quests"):
                        press(page,domain)
                        press(page,"Open Inventory","Space")
                        verify_view(page,"Inventory",player,inspect=False,pending=None)
                    press(page,"Character")
                    heading = page.get_by_role("heading",name="Character",exact=True,level=2)
                    expect(heading).to_be_focused()
                    page.keyboard.press("Tab")
                    nav = page.get_by_role("navigation",name="Character sections")
                    expect(button(nav,"Overview")).to_be_focused()
                    assert button(nav,"Overview").evaluate("node => getComputedStyle(node).outlineStyle") != "none"
                    page.keyboard.press("Enter")
                    expect(button(nav,"Overview")).to_have_attribute("aria-current","page")
                assert graph(page) == start
            print("PASS direct authenticated six-view navigation and exact data at six widths in both themes")
            page.set_viewport_size({"width":1280,"height":850})
            page.evaluate(TRACE)
            raw = exercise(page,start,"Accept assignment","Projected wallet:",topic="A Clear Quay",discard=True)
            raw = exercise(page,raw,"Withdraw before work","Projected wallet:",topic="A Clear Quay")
            raw = exercise(page,raw,"Accept assignment","Projected wallet:",topic="A Clear Quay")
            stale = context.new_page()
            try:
                reopen(stale, origin)
                stage(stale,"Complete assigned work and report",topic="A Clear Quay")
                raw = exercise(page,raw,"Complete assigned work and report","Projected wallet: 16g 8s 9c",
                               topic="A Clear Quay",fault="abort")
                press(stale,"Save")
                expect(stale.get_by_role("alert")).to_contain_text(re.compile("stale|changed|Reopen",re.I),timeout=45000)
                expect(button(stale,"Save")).to_be_disabled()
                assert graph(stale) == raw
                reopen(stale,origin)
                traverse(stale,retained(raw)[2]["playerState"])
                assert graph(stale) == raw
            finally:
                stale.close()
            raw = exercise(page,raw,"Accept quest","Projected journal:",topic="Soundings of Ashen Reef")
            raw = exercise(page,raw,"Travel to Ashen Reef","Projected destination: Ashen Reef",travel=True)
            for shift in range(1,5):
                raw = exercise(page,raw,"Advance Ashen Reef survey shift",f"Projected survey shifts: {shift} / 4")
            raw = exercise(page,raw,"Travel to Starfall Port","Projected destination: Starfall",travel=True)
            page.set_viewport_size({"width":844,"height":390})
            raw = exercise(page,raw,"Submit Soundings — 5 gold","Projected wallet: 21g 8s 9c",
                           topic="Report Soundings findings",fault="lost")
            final_head, _, final = retained(raw)
            assert final["playerState"]["currency"] == {"gold":21,"silver":8,"copper":9}
            assert not errors, errors
            archive = page.evaluate("""async () => {
              const {openCleanEpochAccountStore} = await import('/src/game-shell/cleanEpochAccountStore.ts');
              const store = await openCleanEpochAccountStore();
              try { return await store.exportArchive(); } finally { store.close(); }
            }""")
        with launch(directory) as context:
            page = context.pages[0]
            reopen(page,origin)
            traverse(page,final["playerState"])
            assert graph(page) == raw
    with TemporaryDirectory(prefix="lineage-u2c-restore-") as directory:
        with launch(directory) as context:
            page = context.pages[0]
            page.goto(origin)
            page.locator("summary").filter(has_text="Restore epoch backup").press("Enter")
            page.get_by_label("Choose epoch backup file").set_input_files({
                "name":"u2c.json","mimeType":"application/json","buffer":archive.encode()})
            expect(page.get_by_role("option",name=re.compile("^" + ACCOUNT))).to_have_count(1,timeout=60000)
            reopen(page,origin)
            traverse(page,final["playerState"])
            assert graph(page) == raw
    print("PASS direct original-slot cold and archive data " + final_head["intent"]["slotGenerationId"])


if __name__ == "__main__":
    endpoint, = sys.argv[1:]
    assert endpoint == os.environ["LINEAGE_TASK_OWNED_ORIGIN"] and endpoint.startswith("http://127.0.0.1:")
    with sync_playwright() as tools:
        run(tools.chromium, endpoint)

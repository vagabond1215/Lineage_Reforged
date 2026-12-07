"""Independent ordinary U3 review. Reuses only pre-U1 account creation and raw IndexedDB reads."""
import json
import os
import re
import runpy
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import expect, sync_playwright

entry = runpy.run_path(str(Path(__file__).with_name("first-world-a3b-ui-browser-qa.py")))
read_graph = entry["snapshot"]
skill_catalog = Path(__file__).resolve().parents[3] / "packages/content/base/player/skills.json"
skills = {row["id"]: row["name"] for row in json.loads(skill_catalog.read_text(encoding="utf-8-sig"))["records"]}
ACCOUNT = "Independent U3 Review"
NAME = "EldarionNorthwindHarborward Ternvale"
OFFER = "Soundings of Ashen Reef"
WORK = "A Clear Quay"
REPORT = "Report Soundings findings"
CONTACT = "Speak with Duty Harbormaster"
END = "End conversation"
OFFICE = "Visit the Harbormaster's Office"
SUBMISSION = "View the submission office"
PASSAGE = "View Soundings passage"
ANCHORAGE = "View Survey Anchorage"
SURROUNDINGS = "View current surroundings"
FILTERS = ["All records", "Known offers", "Active", "Completed", "Failed", "Withdrawn"]
VIEWS = ["Overview", "Attributes", "Skills", "Equipment", "Inventory", "Condition"]
SIZES = [(1280, 850), (768, 980), (375, 667), (320, 700), (844, 390), (640, 425)]
MUTATION = re.compile(r"^(Accept quest|Accept assignment|Withdraw before work|Complete assigned work and report|Travel to .+|Board passenger passage to .+|Advance Ashen Reef survey shift|Submit Soundings .+|Equip .+|Unequip|Use .+|Retire Character|Quick Save)$")
TRACE = """async () => {
  const { CleanEpochAccountStore: Store } = await import('/src/game-shell/cleanEpochAccountStore.ts');
  const { CampaignIndexedDbStore: Campaign } = await import('/src/game-shell/campaignIndexedDbStore.ts');
  const trace = window.u3cTrace = { preview: [], save: [], fault: '', committed: false };
  for (const [method, log] of [['previewWorldProgress', 'preview'], ['saveWorldProgress', 'save']]) {
    const invoke = Store.prototype[method];
    Store.prototype[method] = function(authority, scope, request) {
      trace[log].push(structuredClone({ scope, request }));
      return invoke.call(this, authority, scope, request);
    };
  }
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function(value, ...args) {
    if (this.name === 'worldPlayableHeadsV9' && value?.version === 2 && value.progress) {
      if (trace.fault === 'abort') {
        trace.fault = '';
        this.transaction.abort();
        throw new DOMException('U3 review abort', 'AbortError');
      }
      if (trace.fault === 'lost')
        this.transaction.addEventListener('complete', () => { trace.committed = true; }, { once: true });
    }
    return put.apply(this, [value, ...args]);
  };
  for (const [owner, key] of [[Store, 'readWorldFounder'], [Campaign, 'read']]) {
    const read = owner.prototype[key];
    owner.prototype[key] = function(...args) {
      if (trace.fault === 'lost' && trace.committed) return Promise.reject(new Error('U3 review lost acknowledgement'));
      return read.apply(this, args);
    };
  }
}"""


def button(scope, label):
    return scope.get_by_role("button", name=label, exact=True)


def key(scope, label, stroke="Enter"):
    target = button(scope, label)
    expect(target).to_be_enabled(timeout=30000)
    target.press(stroke)


def region(scope, label):
    return scope.get_by_role("region", name=label, exact=True)


def capture(page, label):
    if folder := os.getenv("U3C_SCREENSHOTS"):
        page.screenshot(path=str(Path(folder) / (label + ".png")))


def controls(scope):
    rows = scope.get_by_role("button").evaluate_all(
        "nodes => nodes.map(node => [(node.getAttribute('aria-label') ?? node.innerText).trim(), node.disabled])")
    return [tuple(row) for row in rows]


def inspect_graph(raw):
    head, = raw["worldPlayableHeadsV9"]
    slot, = raw["slots"]
    control, = raw["controls"]
    envelope = json.loads(slot["raw"])
    state = json.loads(envelope["snapshot"])
    assert head["intent"]["attempt"]["slotId"] == "slot-1"
    assert head["revision"] == envelope["headRevision"] == control["value"]["headRevision"]
    assert head["clock"]["elapsedWorldSeconds"] == state["clock"]["tick"] * 3600
    assert len(raw["descendantPublicationRecoveries"]) == head["revision"] - 1
    if head["revision"] > 1:
        for identity in ("artifactId", "publicationId"):
            assert head["progress"][identity] == envelope[identity]
    return head, envelope, state


def enter_character(page):
    key(page, NAME)
    key(page, "Continue")
    expect(region(page, "Current situation")).to_be_visible(timeout=60000)


def login(page, endpoint):
    page.goto(endpoint, wait_until="domcontentloaded")
    entry["sign_in"](page, ACCOUNT)
    entry["library"](page)
    key(page, "Open World")
    enter_character(page)


def found(page, endpoint):
    page.goto(endpoint, wait_until="domcontentloaded")
    entry["register"](page, ACCOUNT)
    entry["library"](page)
    entry["creator"](page, "Independent Review Starfall").click()
    key(page, "Open World")
    key(page, "Create Character")
    key(page, "Next from Human")
    first, last = NAME.split()
    page.get_by_label("First name", exact=True).fill(first)
    page.get_by_label("Last name", exact=True).fill(last)
    page.get_by_role("group", name=re.compile(r"^Eyes? color options")).get_by_role("button").last.click()
    key(page, "Next")
    for kind, place in [("Continent", "The Myridian Chain"), ("Region", "Starfall Isle"), ("Settlement", "Starfall Port")]:
        key(page.get_by_role("group", name=kind + " selections"), place)
        key(page, "Next")
    page.get_by_role("button", name=re.compile("Journey.s End")).click()
    key(page, "Next")
    key(page, "Read Opening")
    key(page, "Survey the town approach")
    key(page, "Create Character")
    enter_character(page)


def detail(page, topic):
    office = page.get_by_role("article", name="Harbormaster's Office")
    if button(office, END).count():
        key(office, END)
    key(office, CONTACT, "Space")
    expect(office.get_by_role("heading", name="Harbor matters", exact=True)).to_be_focused()
    key(office, topic)
    heading = office.get_by_role("heading", name=topic, exact=True)
    expect(heading).to_be_focused()
    pane = region(office, "Harbor work" if topic == WORK else "Soundings details")
    expect(pane).to_be_visible()
    return office, pane


def journal(page, quest_filter, links=(), work_filter=None, pending=False, first=False, shifts=None):
    key(page, "Quests")
    pane = region(page, "Quests")
    filter_row = pane.get_by_role("group", name="Filter journal records", exact=True)
    records = pane.get_by_role("group", name="Journal records", exact=True)
    expect(filter_row.get_by_role("button")).to_have_text(FILTERS)
    assert controls(filter_row) == [(name, False) for name in FILTERS], controls(filter_row)
    expect(filter_row.get_by_role("button", pressed=True)).to_have_text("All records")
    for label in FILTERS:
        switch = button(filter_row, label)
        switch.press("Space")
        expect(switch).to_be_focused()
        expect(filter_row.get_by_role("button", pressed=True)).to_have_text(label)
        visible_quest = label in ("All records", quest_filter)
        visible_work = work_filter is not None and label in ("All records", work_filter)
        expect(records.get_by_role("heading", name=OFFER, exact=True)).to_have_count(int(visible_quest))
        if visible_quest and shifts is not None and quest_filter == "Active":
            expect(records.get_by_text(f"Confirmed survey shifts: {shifts} / 4", exact=True)).to_be_visible()
        expect(records.get_by_role("article", name="A Clear Quay commitment")).to_have_count(int(visible_work))
        expect(records.get_by_text("A Clear Quay · Acceptance prepared, not saved.", exact=True)).to_have_count(int(first))
        expected = ([SURROUNDINGS] if first or (visible_work and work_filter != "Completed") else []) + (list(links) if visible_quest else [])
        expect(records.get_by_role("button")).to_have_count(len(expected))
        assert controls(records) == [(name, False) for name in expected], (label, controls(records), expected)
        expect(pane.get_by_role("button")).to_have_count(len(FILTERS) + len(expected))
        expect(records.get_by_text("No confirmed records in this view.", exact=True)).to_have_count(
            int(not visible_quest and not visible_work and label != "All records"))
        if pending:
            expect(region(page, "Action preview")).to_be_visible()
            expect(button(page, "Save")).to_have_count(1)
            expect(button(page, "Save")).to_be_enabled()
    return records


def responsive(page, endpoint, initial):
    for theme in ("dark", "light"):
        page.evaluate("(theme) => localStorage.setItem('cataclysm-rpg.theme-mode',theme)", theme)
        login(page, endpoint)
        expect(page.locator("html")).to_have_attribute("data-theme", theme)
        for width, height in SIZES:
            page.set_viewport_size({"width": width, "height": height})
            expect(button(page, "Save")).to_be_in_viewport()
            expect(button(page, "Back to World Characters")).to_be_in_viewport()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            records = journal(page, "Known offers", (OFFICE,))
            key(region(page, "Quests"), "Known offers")
            if width in (320, 844):
                capture(page, f"u3c-journal-{theme}-{width}")
            key(records, OFFICE)
            expect(page.get_by_role("heading", name="Current situation", exact=True)).to_be_focused()
            expect(button(page, END)).to_have_count(0)
            office, soundings = detail(page, OFFER)
            assert controls(soundings) == [("Accept quest", False), ("Decline", False)]
            _, _, state = inspect_graph(initial)
            row, = [quest for quest in state["sessionState"]["questJournal"] if quest["id"] == "quest.ashen_reef_survey"]
            assert soundings.get_by_role("listitem").all_text_contents() == row["objectives"]
            assert len(row["objectives"]) == 4
            expect(soundings.get_by_text("5 gold on accepted submission", exact=True)).to_be_visible()
            page.keyboard.press("Tab")
            expect(button(soundings, "Accept quest")).to_be_focused()
            assert button(soundings, "Accept quest").evaluate("node => getComputedStyle(node).outlineStyle") != "none"
            key(soundings, "Decline")
            expect(button(office, OFFER)).to_be_focused()
            assert controls(office) == [(END, False), (OFFER, False), (WORK, False)]
            key(office, WORK)
            work = region(office, "Harbor work")
            expect(work.locator("p").first).to_have_text("Clear the three assigned debris groups on the safe dry cargo approach. Leave the loose board in place and report it. Return the borrowed broom and basket.")
            expect(work.get_by_text("One ordinary hour · 9 Copper Pennies · One finite assignment", exact=True)).to_be_visible()
            assert controls(work) == [("Accept assignment", False), ("Decline", False)]
            if width in (320, 844):
                capture(page, f"u3c-work-{theme}-{width}")
            key(work, "Decline")
            expect(button(office, WORK)).to_be_focused()
            key(office, END)
            expect(button(office, CONTACT)).to_be_focused()
        assert read_graph(page) == initial
    page.set_viewport_size({"width": 1280, "height": 850})
    print("PASS actual contact topics, terms, four retained objectives, role focus and no mutation across six CSS sizes in both themes")


def stage(page, label, topic=None, travel=False):
    key(page, "World" if travel else "Home")
    if topic:
        _, pane = detail(page, topic)
    else:
        pane = region(page, "World" if travel else "Current situation")
    key(pane, label)
    expect(button(page, "Save")).to_be_enabled(timeout=45000)
    if topic:
        expect(pane.get_by_role("heading", name=topic, exact=True)).to_be_focused()
        expect(button(pane, label)).to_be_disabled()
        expect(button(pane, "Back to topics")).to_be_enabled()
        expect(button(page, END)).to_be_enabled()
    if label == "Advance Ashen Reef survey shift":
        survey = region(pane, "Soundings survey")
        expect(survey.get_by_role("heading")).to_be_focused()
        expect(button(survey, label)).to_be_disabled()


def player_views(page, state, projection):
    key(page, "Character")
    nav = page.get_by_role("navigation", name="Character sections", exact=True)
    wallet = state["playerState"]["currency"]
    for section in VIEWS:
        key(nav, section)
        expect(button(nav, section)).to_have_attribute("aria-current", "page")
        expect(region(page, "Action preview")).to_contain_text(projection)
        if section == "Skills":
            rows = region(page, "Recorded skills").get_by_role("listitem")
            records = state["playerState"]["skills"]
            expect(rows).to_have_count(len(records))
            for index, skill in enumerate(records):
                label = f"{skills[skill['id']]} · Rank {skill['rank']} · {skill['source'].title()}"
                expect(rows.nth(index).locator("p").first).to_have_text(label)
        if section == "Inventory":
            for name, coin in [("Gold Crown", "gold"), ("Silver Shard", "silver"), ("Copper Penny", "copper")]:
                label = region(page, "Wallet").locator("dt").filter(has_text=re.compile("^" + re.escape(name) + "$"))
                expect(label.locator("xpath=following-sibling::dd")).to_have_text(str(wallet[coin]))
    key(page, "Open Inventory")
    expect(button(nav, "Inventory")).to_have_attribute("aria-current", "page")


def inspect_pending(page, state, projection, qfilter, links, wfilter, first):
    header = page.locator("[data-world-gameplay] header")
    wallet = state["playerState"]["currency"]
    for target in ("Home", "World", "Character", "Quests"):
        key(page, target)
        if target == "Character":
            expect(page.get_by_role("navigation", name="Character sections", exact=True)).to_be_visible()
        else:
            expect(region(page, "Current situation" if target == "Home" else target)).to_be_visible()
        expect(header).to_contain_text("Confirmed ·")
        expect(header).to_contain_text(f"World hour {state['clock']['tick']}")
        expect(header).to_contain_text(f"Wallet {wallet['gold']}g {wallet['silver']}s {wallet['copper']}c")
        expect(region(page, "Action preview")).to_contain_text(projection)
        for mutation in page.get_by_role("button", name=MUTATION).all():
            expect(mutation).to_be_disabled()
    shifts = len((state.get("nativeSurvey") or {}).get("results", []))
    journal(page, qfilter, links, wfilter, pending=True, first=first, shifts=shifts)
    player_views(page, state, projection)


def perform(page, raw, label, expected_action, projection, *, topic=None, travel=False,
            fault=None, discard=False, qfilter="Known offers", links=(OFFICE,), wfilter=None, first=False):
    head, envelope, prior = inspect_graph(raw)
    trace = lambda: page.evaluate("structuredClone(window.u3cTrace)")
    start = trace()
    stage(page, label, topic, travel)
    prepared = trace()
    assert len(prepared["preview"]) == len(start["preview"]) + 1 and prepared["save"] == start["save"]
    request = prepared["preview"][-1]
    payload = request["request"]
    action = payload["action"]
    assert action["kind"] == expected_action[0]
    if len(expected_action) > 1:
        assert (action["command"]["kind"] if action["kind"] == "clear_quay" else action["id"]) == expected_action[1]
    assert payload["artifactId"] == envelope["artifactId"] and payload["sourcePublicationId"] == envelope["publicationId"]
    assert payload["worldRevision"] == head["revision"] and payload["characterId"] == head["intent"]["characterId"]
    account, = raw["accounts"]
    assert payload["accountRevision"] == account["revision"]
    assert request["scope"] == {
        "worldInstanceId": head["worldInstanceId"],
        "expectedAccountGeneration": head["accountLifecycleGeneration"],
        "expectedWorldRevision": 0,
        "sourceFingerprint": head["sourceFingerprint"],
        "projectionFingerprint": head["projectionFingerprint"],
    }
    if action["kind"] == "clear_quay":
        assert action["command"]["termsVersion"] == 1
        assert action["command"]["publicationId"] == payload["publicationId"]
        assert action["command"]["occurrenceId"].startswith("quest.starfall_clear_quay.")
    inspect_pending(page, prior, projection, qfilter, links, wfilter, first)
    assert trace() == prepared and read_graph(page) == raw
    if discard:
        page.once("dialog", lambda dialog: dialog.accept())
        key(page, "Back to World Characters")
        enter_character(page)
        assert read_graph(page) == raw
        expect(region(page, "Action preview")).to_have_count(0)
        stage(page, label, topic, travel)
        new = trace()["preview"][-1]
        assert new["request"]["sourcePublicationId"] == payload["sourcePublicationId"]
        assert new["request"]["publicationId"] != payload["publicationId"]
        request, payload = new, new["request"]
    committed = None
    save_count = len(trace()["save"])
    if fault:
        page.evaluate("(fault) => Object.assign(window.u3cTrace, {fault, committed:false})", fault)
        key(page, "Save")
        expect(page.get_by_role("alert")).to_contain_text(
            "Retry the same Save" if fault == "abort" else "U3 review lost acknowledgement", timeout=60000)
        expect(region(page, "Action preview").get_by_role("heading")).to_have_text("Save outcome not confirmed")
        interim = read_graph(page)
        if fault == "abort":
            assert interim == raw
        else:
            assert inspect_graph(interim)[0]["progress"]["publicationId"] == payload["publicationId"]
            committed = interim
            key(page, "Quests")
            key(region(page, "Quests"), "Failed")
            capture(page, "u3c-pending-report-failed-filter")
        page.evaluate("window.u3cTrace.fault=''")
        inspect_pending(page, prior, projection, qfilter, links, wfilter, first)
        assert read_graph(page) == interim
    withdrawing = expected_action == ("clear_quay", "withdraw")
    if withdrawing:
        key(page, "Quests")
        key(region(page, "Quests"), "Withdrawn", "Space")
        expect(region(page, "Quests").get_by_role("article", name="A Clear Quay commitment")).to_have_count(0)
        expect(region(page, "Action preview")).to_be_visible()
    key(page, "Save")
    expect(button(page, "Save")).to_be_disabled(timeout=60000)
    if withdrawing:
        journal_view = region(page, "Quests")
        expect(journal_view.get_by_role("button", pressed=True)).to_have_text("Withdrawn")
        expect(journal_view.get_by_text("A Clear Quay · Withdrawn before work.", exact=True)).to_be_visible()
    expect(region(page, "Action preview")).to_have_count(0)
    after = read_graph(page)
    next_head, updated, state = inspect_graph(after)
    assert next_head["revision"] == head["revision"] + 1 and next_head["intent"] == head["intent"]
    assert next_head["progress"]["publicationId"] == payload["publicationId"] == updated["publicationId"]
    assert trace()["save"][save_count:] == [request] * (2 if fault else 1)
    if committed is not None:
        assert committed == after
    if expected_action[0] == "quest":
        quest, = [row for row in state["sessionState"]["questJournal"] if row["id"] == expected_action[1]]
        assert (quest["category"], quest["tracked"], quest["statusLabel"]) == ("active", True, "Tracked")
    player, old_player = state["playerState"], prior["playerState"]
    expected_wallet = dict(old_player["currency"])
    if expected_action == ("clear_quay", "complete"):
        expected_wallet["copper"] += 9
        assert next_head["clock"]["elapsedWorldSeconds"] - head["clock"]["elapsedWorldSeconds"] == 3600
        assert player["progression"] == old_player["progression"]
    if expected_action == ("turn_in",):
        expected_wallet["gold"] += 5
    assert player["currency"] == expected_wallet
    for field in ("gear", "inventory", "coreData", "attributes", "traits"):
        assert player[field] == old_player[field]
    if expected_action != ("survey",):
        assert player["skills"] == old_player["skills"]
    else:
        rank = state["nativeSurvey"]["results"][-1]["material"]["skill"]
        ranks = lambda rows: {item["id"]: item["rank"] for item in rows}
        expected = ranks(old_player["skills"])
        assert rank["rankBefore"] == expected.get(rank["skillId"], 0)
        assert rank["rankAfter"] == rank["rankBefore"] + rank["appliedDelta"]
        assert rank["appliedDelta"] in (0, 1)
        if rank["appliedDelta"]:
            expected[rank["skillId"]] = rank["rankAfter"]
        assert ranks(player["skills"]) == expected
    print("PASS independent pending and publication", label, next_head["revision"], payload["publicationId"])
    return after


def check_work_identity(chromium, endpoint):
    """Minimal authenticated reproduction, with no injected quests or commands."""
    with TemporaryDirectory(prefix="lineage-u3c-work-record-") as profile:
        with chromium.launch_persistent_context(profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"]) as context:
            page = context.pages[0]
            found(page, endpoint)
            stage(page, "Accept assignment", WORK)
            key(page, "Save")
            expect(button(page, "Save")).to_be_disabled(timeout=60000)
            expect(region(page, "Action preview")).to_have_count(0)
            raw = read_graph(page)
            head, envelope, state = inspect_graph(raw)
            work = state["nativeClearQuay"]
            assert work["phase"] == "accepted"
            retained, = [row for row in state["sessionState"]["questJournal"] if row["id"] == work["occurrenceId"]]
            assert retained["category"] == "active"
            print("Verified native owner and journal refer to one occurrence", json.dumps({
                "revision": head["revision"], "slot": head["intent"]["attempt"]["slotId"],
                "publication": envelope["publicationId"], "occurrence": work["occurrenceId"],
                "phase": work["phase"], "journalTitle": retained["title"], "journalStatus": retained["statusLabel"],
            }), flush=True)
            observations = []
            for pending in (False, True):
                if pending:
                    stage(page, "Withdraw before work", WORK)
                    expect(region(page, "Action preview").get_by_role("heading")).to_have_text(
                        "Withdrawal prepared, not saved")
                key(page, "Quests")
                pane = region(page, "Quests")
                records = pane.get_by_role("group", name="Journal records", exact=True)
                for filter_name in ("All records", "Active"):
                    key(pane, filter_name)
                    expect(records.get_by_role("article", name="A Clear Quay commitment")).to_be_visible()
                    cards = records.get_by_role("article").filter(has_text=WORK).all_inner_texts()
                    assert read_graph(page) == raw
                    observations.append((pending, filter_name, cards))
                    print("Visible commitment cards:", json.dumps(observations[-1]), flush=True)
                    capture(page, f"u3c-work-identity-{filter_name.lower().replace(' ', '-')}-{pending}")
            assert all(len(cards) == 1 for _, _, cards in observations), observations


def run(chromium, endpoint):
    def launch(folder):
        return chromium.launch_persistent_context(folder, executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                                                   viewport={"width": 1280, "height": 850})
    with TemporaryDirectory(prefix="lineage-u3c-ordinary-") as profile:
        with launch(profile) as context:
            page = context.pages[0]
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            found(page, endpoint)
            raw = read_graph(page)
            responsive(page, endpoint, raw)
            page.evaluate(TRACE)
            raw = perform(page, raw, "Accept assignment", ("clear_quay", "accept"), "Projected wallet: 16g 8s 0c",
                          topic=WORK, first=True, discard=True)
            raw = perform(page, raw, "Withdraw before work", ("clear_quay", "withdraw"), "Projected wallet: 16g 8s 0c",
                          topic=WORK, wfilter="Active")
            raw = perform(page, raw, "Accept assignment", ("clear_quay", "accept"), "Projected wallet: 16g 8s 0c",
                          topic=WORK, wfilter="Withdrawn")
            stale = context.new_page()
            try:
                login(stale, endpoint)
                stage(stale, "Complete assigned work and report", topic=WORK)
                raw = perform(page, raw, "Complete assigned work and report", ("clear_quay", "complete"),
                              "Projected wallet: 16g 8s 9c", topic=WORK, fault="abort", wfilter="Active")
                key(stale, "Save")
                expect(stale.get_by_role("alert")).to_contain_text(re.compile("changed|stale|Reopen", re.I), timeout=60000)
                expect(button(stale, "Save")).to_be_disabled()
                assert read_graph(stale) == raw
            finally:
                stale.close()
            raw = perform(page, raw, "Accept quest", ("quest", "quest.ashen_reef_survey"), "Projected journal: Soundings of Ashen Reef · Tracked",
                          topic=OFFER, wfilter="Completed")
            raw = perform(page, raw, "Travel to Ashen Reef", ("travel", "location.ashen_reef"), "Projected destination: Ashen Reef",
                          travel=True, qfilter="Active", links=(PASSAGE,), wfilter="Completed")
            for shift in range(1, 5):
                key(page, "Home")
                expect(button(page, CONTACT)).to_have_count(0)
                expect(region(page, "Soundings survey").get_by_text(f"Confirmed survey shifts: {shift-1} / 4", exact=True)).to_be_visible()
                raw = perform(page, raw, "Advance Ashen Reef survey shift", ("survey",),
                              f"Projected survey shifts: {shift} / 4", qfilter="Active",
                              links=(ANCHORAGE,), wfilter="Completed")
            key(page, "Home")
            expect(button(page, "Advance Ashen Reef survey shift")).to_have_count(0)
            raw = perform(page, raw, "Travel to Starfall Port", ("travel", "settlement.starfall_port"), "Projected destination: Starfall Harbormaster's Office",
                          travel=True, qfilter="Active", links=(PASSAGE,), wfilter="Completed")
            page.set_viewport_size({"width": 844, "height": 390})
            key(page, "Home")
            _, report = detail(page, REPORT)
            expect(report.get_by_text("All four survey shifts are confirmed. Submit the completed survey packet at the office.", exact=True)).to_be_visible()
            assert controls(report) == [("Submit Soundings — 5 gold", False), ("Back to topics", False)]
            capture(page, "u3c-confirmed-report")
            raw = perform(page, raw, "Submit Soundings — 5 gold", ("turn_in",), "Projected wallet: 21g 8s 9c",
                          topic=REPORT, qfilter="Active", links=(SUBMISSION,), wfilter="Completed", fault="lost")
            state = inspect_graph(raw)[2]
            assert state["playerState"]["currency"] == {"gold": 21, "silver": 8, "copper": 9}
            journal(page, "Completed", work_filter="Completed")
            key(region(page, "Quests"), "Completed")
            expect(page.get_by_text("Soundings payment received: 5 gold.", exact=True)).to_have_count(1)
            expect(page.get_by_text("Payment received: 9 Copper Pennies for 1 hour of work.", exact=True)).to_have_count(1)
            assert not errors, errors
            archive = page.evaluate("""async () => {
              const {openCleanEpochAccountStore} = await import('/src/game-shell/cleanEpochAccountStore.ts');
              const store = await openCleanEpochAccountStore();
              try { return await store.exportArchive(); } finally { store.close(); }
            }""")
        with launch(profile) as context:
            page = context.pages[0]
            login(page, endpoint)
            assert read_graph(page) == raw
    with TemporaryDirectory(prefix="lineage-u3c-archive-") as profile:
        with launch(profile) as context:
            page = context.pages[0]
            page.goto(endpoint)
            page.locator("summary").filter(has_text="Restore epoch backup").press("Enter")
            page.get_by_label("Choose epoch backup file").set_input_files(
                {"name": "u3c.json", "mimeType": "application/json", "buffer": archive.encode()})
            expect(page.get_by_role("option", name=re.compile("^" + ACCOUNT))).to_have_count(1, timeout=60000)
            login(page, endpoint)
            assert read_graph(page) == raw
            journal(page, "Completed", work_filter="Completed")
            key(region(page, "Quests"), "Completed")
            expect(page.get_by_text("Soundings payment received: 5 gold.", exact=True)).to_be_visible()
            expect(page.get_by_text("Payment received: 9 Copper Pennies for 1 hour of work.", exact=True)).to_be_visible()
    final, _, _ = inspect_graph(raw)
    print("PASS both payments, cold and authenticated archive tree", json.dumps(final["progress"]), final["intent"]["slotGenerationId"])


if __name__ == "__main__":
    endpoint, *flags = sys.argv[1:]
    assert flags in ([], ["--check-work-identity"])
    assert endpoint == os.environ["LINEAGE_TASK_OWNED_ORIGIN"] and endpoint.startswith("http://127.0.0.1:")
    with sync_playwright() as p:
        (check_work_identity if flags else run)(p.chromium, endpoint)

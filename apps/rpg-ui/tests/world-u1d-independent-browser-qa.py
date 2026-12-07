"""Direct ordinary World acceptance, using pre-U1 account and raw graph fixtures."""
import argparse
from dataclasses import dataclass
import json
import os
from pathlib import Path
import re
import runpy
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


character = runpy.run_path(str(Path(__file__).with_name("world-character-inspection-assertions.py")))

fixture = runpy.run_path(str(Path(__file__).with_name("first-world-a3b-ui-browser-qa.py")))
graph = fixture["snapshot"]
CONTACT, END = "Speak with Duty Harbormaster", "End conversation"
OFFER, WORK, REPORT = "Soundings of Ashen Reef", "A Clear Quay", "Report Soundings findings"
ACCEPT, TAKE, WITHDRAW = "Accept quest", "Accept assignment", "Withdraw before work"
COMPLETE, SURVEY, SUBMIT = "Complete assigned work and report", "Advance Ashen Reef survey shift", "Submit Soundings — 5 gold"
OUTWARD, RETURN = "Travel to Ashen Reef", "Travel to Starfall Port"
PORT, OFFICE, REEF = "Starfall Port", "Starfall Harbormaster's Office", "Ashen Reef"
QUEST_ID, ROSTER = "quest.ashen_reef_survey", "Back to World Characters"
OFFICE_LINK, REPORT_LINK = "Visit the Harbormaster's Office", "View the submission office"
REEF_LINK, PASSAGE_LINK = "View Survey Anchorage", "View Soundings passage"
EARLY_WALLET = {"gold": 16, "silver": 8, "copper": 0}
FINAL_WALLET = {"gold": 21, "silver": 8, "copper": 9}
VIEWS = ((1280, 850), (768, 980), (375, 667), (320, 700), (844, 390), (640, 425))

TRACE = """async () => {
  const {CleanEpochAccountStore} = await import('/src/game-shell/cleanEpochAccountStore.ts');
  const {CampaignIndexedDbStore} = await import('/src/game-shell/campaignIndexedDbStore.ts');
  const trace = window.u1dTrace = {previews: [], saves: [], fault: '', committed: false};
  for (const [method, log] of [['previewWorldProgress', 'previews'], ['saveWorldProgress', 'saves']]) {
    const original = CleanEpochAccountStore.prototype[method];
    CleanEpochAccountStore.prototype[method] = function(auth, scope, request) {
      trace[log].push(structuredClone({scope, request}));
      return original.call(this, auth, scope, request);
    };
  }
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function(value, ...args) {
    if (this.name === 'worldPlayableHeadsV9' && value?.version === 2 && value.progress) {
      if (trace.fault === 'abort') {
        trace.fault = '';
        this.transaction.abort();
        throw new DOMException('U1-D World transaction abort', 'AbortError');
      }
      if (trace.fault === 'lost') {
        this.transaction.addEventListener('complete', () => { trace.committed = true; }, {once: true});
      }
    }
    return put.apply(this, [value, ...args]);
  };
  for (const [owner, key] of [[CleanEpochAccountStore, 'readWorldFounder'], [CampaignIndexedDbStore, 'read']]) {
    const read = owner.prototype[key];
    owner.prototype[key] = function(...args) {
      if (trace.fault === 'lost' && trace.committed) return Promise.reject(new Error('U1-D acknowledgement lost'));
      return read.apply(this, args);
    };
  }
}"""


@dataclass(frozen=True)
class Scene:
    place: str
    topics: tuple[str, ...] = ()
    route: str | None = None
    shifts: int | None = None
    link: str | None = None


@dataclass(frozen=True)
class Action:
    label: str
    kind: str
    preview: str
    detail: str
    topic: str | None = None
    verb: str | None = None
    destination: str | None = None


def button(scope, name):
    return scope.get_by_role("button", name=name, exact=True)


def heading(scope, name):
    return scope.get_by_role("heading", name=name, exact=True)


def region(page, name):
    return page.get_by_role("region", name=name, exact=True)


def press(scope, name, key="Enter"):
    control = button(scope, name)
    expect(control).to_be_enabled(timeout=15000)
    control.press(key)


def inventory(scope, enabled=(), disabled=()):
    actual = scope.get_by_role("button").evaluate_all("""nodes => nodes.map(node => [
        (node.getAttribute('aria-label') || node.textContent).trim(), node.matches(':disabled')])""")
    assert sorted(actual) == sorted([[name, False] for name in enabled] + [[name, True] for name in disabled]), actual


JOURNAL_FILTERS = ("All records", "Known offers", "Active", "Completed", "Failed", "Withdrawn")
QUEST_FILTER = {"contracts": "Known offers", "active": "Active", "completed": "Completed", "failed": "Failed"}
WORK_FILTER = {"accepted": "Active", "withdrawn": "Withdrawn", "paid": "Completed"}
WORK_LINK = "View current surroundings"


def journal_inventory(page, links, selection="All records"):
    journal = region(page, "Quests")
    filters = journal.get_by_role("group", name="Filter journal records", exact=True)
    records = journal.get_by_role("group", name="Journal records", exact=True)
    inventory(filters, JOURNAL_FILTERS)
    expect(filters.get_by_role("button", pressed=True)).to_have_count(1)
    expect(button(filters, selection)).to_have_attribute("aria-pressed", "true")
    inventory(records, links)
    expect(journal.get_by_role("button")).to_have_count(len(JOURNAL_FILTERS) + len(links))
    return filters, records


def retained(raw):
    head, = raw["worldPlayableHeadsV9"]
    slot, = raw["slots"]
    control, = raw["controls"]
    envelope = json.loads(slot["raw"])
    campaign = json.loads(envelope["snapshot"])
    assert head["intent"]["attempt"]["slotId"] == "slot-1"
    assert envelope["headRevision"] == control["value"]["headRevision"] == head["revision"]
    assert head["clock"]["elapsedWorldSeconds"] == campaign["clock"]["tick"] * 3600
    if head["version"] == 2:
        assert envelope["artifactId"] == head["progress"]["artifactId"]
        assert envelope["publicationId"] == head["progress"]["publicationId"]
    assert len(raw["descendantPublicationRecoveries"]) == head["revision"] - 1
    assert all(row["status"] == "consumers_completed" for row in raw["descendantPublicationRecoveries"])
    return head, campaign, envelope


def header(page, raw, place):
    _, campaign, _ = retained(raw)
    player, clock = campaign["playerState"], campaign["clock"]
    coins = player["currency"]
    text = page.locator("[data-world-gameplay] header").inner_text()
    assert player["coreData"]["playerName"] in text
    assert f"{place} · Day {clock['day']} · {clock['season']} · World hour {clock['tick']}" in text, text
    assert f"Wallet {coins['gold']}g {coins['silver']}s {coins['copper']}c" in text, text
    for label, key in (("HP", "hp"), ("MP", "mp"), ("ST", "stamina")):
        res = player["resources"][key]
        assert f"{label} {res['current']}/{res['max']}" in text
    expect(button(page, "Save")).to_have_count(1)
    expect(button(page, "Save")).to_be_in_viewport()


def continue_world(page, name):
    press(page, name)
    press(page, "Continue")
    expect(heading(page, "Current situation")).to_be_visible(timeout=60000)
    expect(button(page, "Home")).to_have_attribute("aria-current", "page")


def reopen(page, origin, account, name):
    page.goto(origin, wait_until="domcontentloaded")
    fixture["sign_in"](page, account)
    fixture["library"](page)
    press(page, "Open World")
    continue_world(page, name)


def create_founder(page, origin, account, first):
    page.goto(origin, wait_until="domcontentloaded")
    fixture["register"](page, account)
    fixture["library"](page)
    fixture["creator"](page, account + " World").click()
    expect(button(page, "Open World")).to_be_enabled(timeout=60000)
    press(page, "Open World")
    expect(heading(page, "No characters in this World")).to_be_visible(timeout=45000)
    press(page, "Create Character")
    expect(page.locator("#swc-stage-title")).to_have_text("Lineage", timeout=45000)
    press(page, "Next from Human")
    page.get_by_label("First name", exact=True).fill(first)
    page.get_by_label("Last name", exact=True).fill("Reefford")
    page.get_by_role("group", name=re.compile(r"^Eyes? color options")).get_by_role("button").last.click()
    press(page, "Next")
    for level, place in (("Continent", "The Myridian Chain"), ("Region", "Starfall Isle"), ("Settlement", PORT)):
        press(page.get_by_role("group", name=f"{level} selections"), place)
        press(page, "Next")
    page.get_by_role("button", name=re.compile("Journey.s End")).click()
    press(page, "Next")
    press(page, "Read Opening")
    expect(button(page, "Create Character")).to_be_disabled()
    press(page, "Survey the town approach")
    press(page, "Create Character")
    name = first + " Reefford"
    expect(button(page, name)).to_be_visible(timeout=60000)
    continue_world(page, name)
    initial = graph(page)
    h, campaign, _ = retained(initial)
    assert h["revision"] == 1 and campaign["clock"]["tick"] == 0
    assert campaign["playerState"]["currency"] == EARLY_WALLET
    assert campaign["playerState"]["location"]["siteLabel"] == PORT
    assert QUEST_ID not in campaign["playerState"]["activeQuestIds"]
    assert sum(quest["id"] == QUEST_ID for quest in campaign["sessionState"]["questJournal"]) == 1
    return name, initial


def office(page):
    return page.get_by_role("article", name="Harbormaster's Office", exact=True)


def enter_topic(page, topic):
    press(page, "Quests")
    press(page, "Home")
    press(office(page), CONTACT, "Space")
    expect(heading(office(page), "Harbor matters")).to_be_focused()
    press(office(page), topic)
    expect(heading(office(page), topic)).to_be_focused()


def capture(page, label):
    if os.environ.get("U1D_SCREENSHOTS"):
        page.screenshot(path=str(Path(os.environ["U1D_SCREENSHOTS"]) / f"{label}.png"))


def dimensions(page, size):
    page.set_viewport_size(dict(zip(("width", "height"), size)))
    assert page.evaluate("""() => {
      const pane = document.querySelector('.world-gameplay-panel');
      return document.documentElement.scrollWidth <= innerWidth &&
        pane.scrollWidth <= pane.clientWidth && pane.clientHeight > 110;
    }""")
    character["shell_navigation"](page)
    for name in ("Home", "Save", ROSTER, "Character", "Open Inventory", "World", "Quests"):
        expect(button(page, name)).to_be_in_viewport()


def keyboard_matrix(page, origin, account, name, initial):
    for theme in ("dark", "light"):
        page.evaluate("(value) => localStorage.setItem('cataclysm-rpg.theme-mode', value)", theme)
        reopen(page, origin, account, name)
        expect(page.locator("html")).to_have_attribute("data-theme", theme)
        for size in VIEWS:
            dimensions(page, size)
            press(page, "Quests", "Space")
            expect(button(page, "Quests")).to_be_focused()
            filters, records = journal_inventory(page, [OFFICE_LINK])
            for label in JOURNAL_FILTERS[1:]:
                selected = button(filters, label)
                selected.press("Space")
                expect(selected).to_be_focused()
                journal_inventory(page, [OFFICE_LINK] if label == "Known offers" else [], label)
                expect(records.get_by_role("heading", name=OFFER, exact=True)).to_have_count(int(label == "Known offers"))
                expect(records.get_by_text("No confirmed records in this view.", exact=True)).to_have_count(int(label != "Known offers"))
            press(filters, "All records")
            journal_inventory(page, [OFFICE_LINK])
            if size in ((320, 700), (844, 390)):
                capture(page, f"b2-journal-{theme}-{size[0]}x{size[1]}")
            press(region(page, "Quests"), OFFICE_LINK)
            expect(heading(page, "Current situation")).to_be_focused()
            inventory(region(page, "Current situation"), [CONTACT])
            button(page, CONTACT).focus()
            assert button(page, CONTACT).evaluate("node => getComputedStyle(node).outlineStyle") != "none"
            page.keyboard.press("Space")
            expect(heading(page, "Harbor matters")).to_be_focused()
            expect(office(page)).to_have_count(1)
            inventory(office(page), [END, OFFER, WORK])
            for topic, accept in ((OFFER, ACCEPT), (WORK, TAKE)):
                page.keyboard.press("Tab")
                expect(button(page, topic)).to_be_focused()
                page.keyboard.press("Enter")
                expect(heading(office(page), topic)).to_be_focused()
                if topic == OFFER:
                    expect(region(page, "Soundings details").get_by_role("listitem")).to_have_count(4)
                page.keyboard.press("Tab")
                expect(button(page, accept)).to_be_focused()
                expect(button(page, accept)).to_be_in_viewport()
                page.keyboard.press("Tab")
                expect(button(page, "Decline")).to_be_focused()
                page.keyboard.press("Space")
                expect(button(page, topic)).to_be_focused()
            press(page, END)
            expect(button(page, CONTACT)).to_be_focused()
            if size in ((1280, 850), (375, 667), (640, 425)):
                capture(page, f"home-{theme}-{size[0]}x{size[1]}")
        assert graph(page) == initial
    page.set_viewport_size({"width": 1280, "height": 850})
    print("PASS direct dual-topic keyboard and unchanged graph at five sizes plus 640x425 equivalent in both themes")


def inventory_scene(page, scene, before, pending=None):
    _, campaign, _ = retained(before)
    phase = campaign.get("nativeClearQuay", {}).get("phase")
    press(page, "Quests")
    links = [scene.link] if scene.link else []
    if phase in ("accepted", "withdrawn") or (pending and pending.kind == "clear_quay"):
        links.append("View current surroundings")
    filters, records = journal_inventory(page, links)
    if pending or phase == "paid":
        retained_quest = next(row for row in campaign["sessionState"]["questJournal"] if row["id"] == QUEST_ID)
        quest_filter = QUEST_FILTER[retained_quest["category"]]
        pending_work = pending is not None and pending.kind == "clear_quay" and phase is None
        phase_filter = WORK_FILTER.get(phase)
        prior_trace = page.evaluate("window.u1dTrace")
        for label in JOURNAL_FILTERS[1:]:
            press(filters, label)
            expected = [scene.link] if scene.link and label == quest_filter else []
            if pending_work or (phase in ("accepted", "withdrawn") and label == phase_filter):
                expected.append(WORK_LINK)
            journal_inventory(page, expected, label)
            expect(records.get_by_role("heading", name=OFFER, exact=True)).to_have_count(int(label == quest_filter))
            expect(records.get_by_role("article", name="A Clear Quay commitment")).to_have_count(int(label == phase_filter))
            expect(records.get_by_text("A Clear Quay · Acceptance prepared, not saved.", exact=True)).to_have_count(int(pending_work))
            expect(records.get_by_text("No confirmed records in this view.", exact=True)).to_have_count(
                int(label != quest_filter and label != phase_filter))
            if pending:
                checked_preview(page, scene, before, pending)
                expect(button(page, "Save")).to_be_enabled()
        assert page.evaluate("window.u1dTrace") == prior_trace
        assert graph(page) == before
        if pending and pending.kind == "turn_in":
            capture(page, "b2-journal-pending-report")
        press(filters, "All records")
        journal_inventory(page, links)
    if scene.link:
        press(region(page, "Quests"), scene.link)
        expect(heading(page, "World" if scene.link == PASSAGE_LINK else "Current situation")).to_be_focused()
    press(page, "World")
    routes = [scene.route] if scene.route else []
    inventory(region(page, "World"), [] if pending else routes, routes if pending else [])
    expect(region(page, "World")).to_contain_text("Current location: " + scene.place)
    def check_confirmed():
        header(page, before, scene.place)
        if pending:
            checked_preview(page, scene, before, pending)

    character["browse_character"](page, campaign["playerState"], check_confirmed)
    assert graph(page) == before

    press(page, "Home")
    home = region(page, "Current situation")
    reads = ([CONTACT] if scene.topics else []) + (["View known routes"] if routes else [])
    survey = [SURVEY] if scene.place == REEF and scene.shifts is not None and scene.shifts < 4 else []
    inventory(home, reads + ([] if pending else survey), survey if pending else [])
    header(page, before, scene.place)
    if phase == "paid":
        expect(home).to_contain_text("Payment received: 9 Copper Pennies for 1 hour of work.")
    if scene.shifts is not None and REPORT not in scene.topics:
        expect(home).to_contain_text(f"Confirmed survey shifts: {scene.shifts} / 4")
    if scene.place == REEF:
        expect(heading(home, "Survey Anchorage")).to_be_visible()
    if not scene.topics:
        expect(office(page)).to_have_count(0)
        return
    expect(office(page)).to_have_count(1)
    press(office(page), CONTACT, "Space")
    inventory(office(page), [END, *scene.topics])
    for topic in scene.topics:
        press(office(page), topic)
        expect(heading(office(page), topic)).to_be_focused()
        commands = {OFFER: [ACCEPT], REPORT: [SUBMIT],
                    WORK: [COMPLETE, WITHDRAW] if phase == "accepted" else [TAKE]}[topic]
        back = "Decline" if not pending and commands[0] in (ACCEPT, TAKE) else "Back to topics"
        inventory(office(page), [END, back, *([] if pending else commands)], commands if pending else [])
        press(office(page), back)
        expect(button(office(page), topic)).to_be_focused()
    press(office(page), END)


def stage(page, action):
    if action.topic:
        enter_topic(page, action.topic)
    else:
        press(page, "World" if action.kind == "travel" else "Home")
    press(page, action.label, "Space" if action.kind in ("quest", "survey") else "Enter")
    expect(button(page, "Save")).to_be_enabled(timeout=45000)


def checked_preview(page, scene, before, action, unknown=False):
    preview = region(page, "Action preview")
    expect(heading(preview, "Save outcome not confirmed" if unknown else action.preview)).to_be_visible()
    expect(preview).to_contain_text(action.detail)
    _, campaign, _ = retained(before)
    expect(preview).to_contain_text(f"Last confirmed World hour: {campaign['clock']['tick']}")
    expect(page.locator("[data-world-gameplay] header")).not_to_contain_text(action.detail)
    header(page, before, scene.place)


def exit_to_roster(page, name, message):
    observed = []
    def confirm(dialog):
        observed.append(dialog.message)
        dialog.accept()
    page.once("dialog", confirm)
    press(page, ROSTER)
    assert len(observed) == 1 and message in observed[0], observed
    if message == "outcome is not confirmed":
        assert "discard" not in observed[0].lower()
    continue_world(page, name)


def save(page, before, request=None):
    old_head, _, _ = retained(before)
    press(page, "Save", "Space")
    expect(button(page, "Save")).to_be_disabled(timeout=45000)
    expect(region(page, "Action preview")).to_have_count(0)
    raw = graph(page)
    head, _, _ = retained(raw)
    assert head["revision"] == old_head["revision"] + 1
    assert head["intent"] == old_head["intent"]
    if request:
        assert head["progress"]["publicationId"] == request["publicationId"]
    return raw


def exercise(page, name, before, scene, action, *, discard=False, stale=None, stale_stage=False):
    old_head, _, envelope = retained(before)
    count = page.evaluate("window.u1dTrace.previews.length")
    stage(page, action)
    assert page.evaluate("window.u1dTrace.previews.length") == count + 1
    request = page.evaluate("window.u1dTrace.previews.at(-1)")
    checked_preview(page, scene, before, action)
    inventory_scene(page, scene, before, action)
    assert graph(page) == before
    assert page.evaluate("window.u1dTrace.previews.length") == count + 1
    assert page.evaluate("window.u1dTrace.previews.at(-1)") == request
    if discard:
        exit_to_roster(page, name, "discard the unsaved action")
        assert graph(page) == before
        stage(page, action)
        discarded = request
        request = page.evaluate("window.u1dTrace.previews.at(-1)")
        assert discarded["request"]["publicationId"] != request["request"]["publicationId"]
    payload = request["request"]
    assert payload["artifactId"] == envelope["artifactId"]
    assert payload["sourcePublicationId"] == envelope["publicationId"]
    assert payload["worldRevision"] == old_head["revision"]
    assert payload["action"]["kind"] == action.kind
    if action.verb:
        assert payload["action"]["command"]["kind"] == action.verb
    if action.destination:
        assert payload["action"]["id"] == action.destination
    if action.kind == "quest":
        assert payload["action"]["id"] == QUEST_ID

    page.evaluate("Object.assign(window.u1dTrace, {saves: [], fault: 'abort', committed: false})")
    press(page, "Save")
    expect(page.get_by_role("alert")).to_contain_text("Retry the same Save", timeout=45000)
    checked_preview(page, scene, before, action, unknown=True)
    assert graph(page) == before
    page.evaluate("window.u1dTrace.fault = 'lost'")
    press(page, "Save")
    expect(page.get_by_role("alert")).to_contain_text("U1-D acknowledgement lost", timeout=45000)
    checked_preview(page, scene, before, action, unknown=True)
    lost = graph(page)
    assert retained(lost)[0]["progress"]["publicationId"] == payload["publicationId"]
    page.evaluate("window.u1dTrace.fault = ''")
    if action.topic:
        enter_topic(page, action.topic)
    elif action.kind == "travel":
        press(page, "Home")
    raw = save(page, before, payload)
    assert page.evaluate("window.u1dTrace.saves") == [request] * 3
    assert raw == lost
    head, result, _ = retained(raw)
    if stale is not None:
        if stale_stage:
            press(stale, "Save")
        else:
            press(stale, "World")
            press(stale, action.label)
        expect(stale.get_by_role("alert")).to_contain_text(re.compile(r"changed|stale|reopen", re.I), timeout=45000)
        expect(button(stale, "Save")).to_be_disabled()
        assert graph(stale) == raw
    if action.kind == "travel":
        expect(heading(page, "Current situation")).to_be_focused()
        assert result["playerState"]["location"]["siteLabel"] == ("Survey Anchorage" if action.label == OUTWARD else OFFICE)
    if action.label == SUBMIT:
        expect(heading(page, "Current situation")).to_be_focused()
    print("PASS " + json.dumps({"action": action.label, "revision": head["revision"],
                                "artifact": head["progress"]["artifactId"], "publication": payload["publicationId"]}))
    return raw


def check_payment(before, after, copper):
    _, old, _ = retained(before)
    _, new, _ = retained(after)
    wallet = dict(old["playerState"]["currency"])
    wallet["copper" if copper else "gold"] += 9 if copper else 5
    assert new["playerState"]["currency"] == wallet
    if copper:
        work = new["nativeClearQuay"]
        assert work["phase"] == "paid" and work["binding"]["slotId"] == "slot-1"
        assert work["occurrenceId"] == old["nativeClearQuay"]["occurrenceId"]
        assert new["clock"]["tick"] == old["clock"]["tick"] + 1
        for key in ("achievements", "progression", "standing", "reputation", "gear", "inventory"):
            assert new["playerState"][key] == old["playerState"][key], key
        for key in ("achievements", "legacy"):
            assert after["accounts"][0]["profile"][key] == before["accounts"][0]["profile"][key], key
        assert new.get("nativeSoundingsTurnIn") == old.get("nativeSoundingsTurnIn")
    else:
        assert new["nativeSoundingsTurnIn"]["paymentGold"] == 5
        assert len(new["nativeSurvey"]["results"]) == len(new["nativeSurvey"]["receipts"]) == 4
        assert new.get("nativeClearQuay") == old.get("nativeClearQuay")
        entries = [row for row in new["sessionState"]["questJournal"] if row["id"] == QUEST_ID]
        assert len(entries) == 1 and entries[0]["category"] == "completed"


def work_action(label, verb, title, wallet):
    return Action(label, "clear_quay", title + " prepared, not saved", "Projected wallet: " + wallet, WORK, verb)


def soundings(page, context, origin, account, name, raw, *, faults=False, suspended=None, uncertain=False):
    phase = retained(raw)[1].get("nativeClearQuay", {}).get("phase")
    accept = Action(ACCEPT, "quest", "Soundings acceptance prepared, not saved", "Projected journal:", OFFER)
    if faults:
        raw = exercise(page, name, raw, Scene(PORT, (OFFER,), link=OFFICE_LINK), accept)
    else:
        stage(page, accept)
        raw = save(page, raw)

    outward = Action(OUTWARD, "travel", "Travel prepared, not saved", "Projected destination: Ashen Reef",
                     destination="location.ashen_reef")
    active_port = Scene(PORT, route=OUTWARD, shifts=0, link=PASSAGE_LINK)
    if faults:
        stale = context.new_page()
        try:
            reopen(stale, origin, account, name)
            raw = exercise(page, name, raw, active_port, outward, stale=stale)
            reopen(stale, origin, account, name)
            header(stale, raw, REEF)
        finally:
            stale.close()
    else:
        inventory_scene(page, active_port, raw)
        if suspended:
            expect(region(page, "Current situation")).to_contain_text("Assignment suspended while Soundings is active.")
        stage(page, outward)
        raw = save(page, raw)

    for shift in range(4):
        survey = Action(SURVEY, "survey", "Survey shift prepared, not saved", f"Projected survey shifts: {shift+1} / 4")
        reef = Scene(REEF, shifts=shift, link=REEF_LINK)
        if faults and shift == 0:
            raw = exercise(page, name, raw, reef, survey)
        else:
            inventory_scene(page, reef, raw)
            if suspended:
                expect(region(page, "Current situation")).to_contain_text("Assignment suspended while Soundings is active.")
            stage(page, survey)
            raw = save(page, raw)
        campaign = retained(raw)[1]
        assert len(campaign["nativeSurvey"]["receipts"]) == shift + 1
        if phase is None:
            assert "nativeClearQuay" not in campaign
    expect(heading(page, "Survey Anchorage")).to_be_focused()

    returned = Action(RETURN, "travel", "Travel prepared, not saved", f"Projected destination: {OFFICE}",
                      destination="settlement.starfall_port")
    complete_reef = Scene(REEF, route=RETURN, shifts=4, link=PASSAGE_LINK)
    if faults:
        stale = context.new_page()
        try:
            reopen(stale, origin, account, name)
            stage(stale, returned)
            raw = exercise(page, name, raw, complete_reef, returned, discard=True, stale=stale, stale_stage=True)
            reopen(stale, origin, account, name)
            header(stale, raw, OFFICE)
        finally:
            stale.close()
    else:
        inventory_scene(page, complete_reef, raw)
        stage(page, returned)
        raw = save(page, raw)

    before = raw
    report_scene = Scene(OFFICE, (REPORT,), shifts=4, link=REPORT_LINK)
    inventory_scene(page, report_scene, before)
    if suspended:
        assert retained(before)[1]["nativeClearQuay"] == suspended
        expect(region(page, "Current situation")).to_contain_text("Assignment suspended while Soundings is active.")
    if phase is None:
        assert "nativeClearQuay" not in retained(before)[1]
    wallet = "21g 8s 9c" if phase == "paid" else "21g 8s 0c"
    report = Action(SUBMIT, "turn_in", "Soundings report prepared, not saved", "Projected wallet: " + wallet, REPORT)
    if faults or uncertain:
        enter_topic(page, REPORT)
        for size in ((320, 700), (844, 390)):
            dimensions(page, size)
            button(page, SUBMIT).scroll_into_view_if_needed()
            capture(page, f"{account.split()[-1]}-report-{size[0]}x{size[1]}")
        page.set_viewport_size({"width": 1280, "height": 850})
        stage(page, report)
        for size in ((320, 700), (844, 390)):
            dimensions(page, size)
            region(page, "Action preview").scroll_into_view_if_needed()
            capture(page, f"{account.split()[-1]}-pending-{size[0]}x{size[1]}")
        page.set_viewport_size({"width": 1280, "height": 850})
        if faults:
            exit_to_roster(page, name, "discard the unsaved action")
            assert graph(page) == before
            raw = exercise(page, name, before, report_scene, report)
        else:
            page.evaluate("Object.assign(window.u1dTrace, {saves: [], fault: 'lost', committed: false})")
            press(page, "Save")
            expect(page.get_by_role("alert")).to_contain_text("U1-D acknowledgement lost", timeout=45000)
            checked_preview(page, report_scene, before, report, unknown=True)
            raw = graph(page)
            page.evaluate("window.u1dTrace.fault = ''")
            exit_to_roster(page, name, "outcome is not confirmed")
            assert graph(page) == raw
            assert len(page.evaluate("window.u1dTrace.saves")) == 1
    else:
        stage(page, report)
        raw = save(page, before)
    check_payment(before, raw, copper=False)
    return raw


def run(chromium, origin, order):
    account = "U1D " + order
    executable = os.environ["CHROMIUM_EXECUTABLE"]
    with TemporaryDirectory(prefix="lineage-u1d-") as profile:
        def launch(path):
            return chromium.launch_persistent_context(path, executable_path=executable, viewport={"width": 1280, "height": 850})
        with launch(profile) as context:
            page = context.pages[0]
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            name, initial = create_founder(page, origin, account, {"work": "Mara", "soundings": "Cora", "suspension": "Nora"}[order])
            character["shell_navigation"](page)
            header(page, initial, PORT)
            if order == "work":
                keyboard_matrix(page, origin, account, name, initial)
            elif order == "soundings":
                page.evaluate("localStorage.setItem('cataclysm-rpg.theme-mode', 'dark')")
                reopen(page, origin, account, name)
            page.evaluate(TRACE)
            if order in ("work", "suspension"):
                take = work_action(TAKE, "accept", "Acceptance", "16g 8s 0c")
                if order == "work":
                    work_scene = Scene(PORT, (OFFER, WORK), link=OFFICE_LINK)
                    raw = exercise(page, name, initial, work_scene, take, discard=True)
                    occurrence = retained(raw)[1]["nativeClearQuay"]["occurrenceId"]
                    raw = exercise(page, name, raw, work_scene, work_action(WITHDRAW, "withdraw", "Withdrawal", "16g 8s 0c"))
                    assert retained(raw)[1]["nativeClearQuay"]["phase"] == "withdrawn"
                    stage(page, take)
                    inventory_scene(page, work_scene, raw, take)
                    raw = save(page, raw)
                    assert retained(raw)[1]["nativeClearQuay"]["occurrenceId"] == occurrence
                    paid = exercise(page, name, raw, work_scene, work_action(COMPLETE, "complete", "Work", "16g 8s 9c"))
                    check_payment(raw, paid, copper=True)
                    raw = soundings(page, context, origin, account, name, paid, faults=True)
                else:
                    stage(page, take)
                    raw = save(page, initial)
                    assignment = retained(raw)[1]["nativeClearQuay"]
                    raw = soundings(page, context, origin, account, name, raw, suspended=assignment)
                    assert retained(raw)[1]["nativeClearQuay"] == assignment
            else:
                raw = soundings(page, context, origin, account, name, initial, uncertain=True)
                assert "nativeClearQuay" not in retained(raw)[1]
                # First direct W1 detail after the verified Soundings receipt.
                inventory_scene(page, Scene(OFFICE, (WORK,)), raw)
                stage(page, work_action(TAKE, "accept", "Acceptance", "21g 8s 0c"))
                raw = save(page, raw)

            if order != "work":
                stage(page, work_action(COMPLETE, "complete", "Work", "21g 8s 9c"))
                final = save(page, raw)
                check_payment(raw, final, copper=True)
            else:
                final = raw
            inventory_scene(page, Scene(OFFICE), final)
            press(page, "Quests")
            expect(region(page, "Quests")).to_contain_text("Soundings payment received: 5 gold.")
            assert graph(page) == final and not errors, errors
            head, campaign, _ = retained(final)
            assert campaign["playerState"]["currency"] == FINAL_WALLET
            archive = page.evaluate("""async () => {
              const {openCleanEpochAccountStore} = await import('/src/game-shell/cleanEpochAccountStore.ts');
              const store = await openCleanEpochAccountStore();
              try { return await store.exportArchive(); } finally { store.close(); }
            }""")
        with launch(profile) as context:
            reopen(context.pages[0], origin, account, name)
            assert graph(context.pages[0]) == final

    if order == "work":
        with TemporaryDirectory(prefix="lineage-u1d-restore-") as profile:
            with launch(profile) as context:
                page = context.pages[0]
                page.goto(origin)
                page.locator("summary").filter(has_text="Restore epoch backup").press("Enter")
                page.get_by_label("Choose epoch backup file").set_input_files({
                    "name": "u1d-disposable.json", "mimeType": "application/json", "buffer": archive.encode()})
                expect(page.get_by_role("option", name=re.compile(r"^U1D work\b"))).to_have_count(1, timeout=60000)
                reopen(page, origin, account, name)
                assert graph(page) == final
                header(page, final, OFFICE)
                print("PASS independent authenticated continuation of the restored full raw graph")
    print("PASS " + json.dumps({"order": order, "revision": head["revision"], "wallet": FINAL_WALLET,
                                "artifact": head["progress"]["artifactId"], "slot": "slot-1",
                                "slotGeneration": head["intent"]["slotGenerationId"]}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    parser.add_argument("--order", choices=("work", "soundings", "suspension"), required=True)
    args = parser.parse_args()
    endpoint = urlsplit(args.origin)
    assert args.origin == os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")
    assert endpoint.scheme == "http" and endpoint.hostname == "127.0.0.1" and endpoint.port
    assert not (endpoint.path or endpoint.query or endpoint.fragment or endpoint.username or endpoint.password)
    with sync_playwright() as playwright:
        run(playwright.chromium, args.origin, args.order)

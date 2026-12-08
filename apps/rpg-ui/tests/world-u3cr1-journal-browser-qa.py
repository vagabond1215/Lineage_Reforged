"""Supplemental authenticated Clear Quay cardinality. Uses the unchanged U3-C transport only."""
import json
import os
from pathlib import Path
import re
import runpy
import sys
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

review = runpy.run_path(str(Path(__file__).with_name("world-u3c-independent-browser-qa.py")))
ACCOUNT, WORK, OFFER = (review[name] for name in ("ACCOUNT", "WORK", "OFFER"))
key, region, button, capture = (review[name] for name in ("key", "region", "button", "capture"))
read_graph, inspect_graph = (review[name] for name in ("read_graph", "inspect_graph"))
stage, perform = (review[name] for name in ("stage", "perform"))

FILTERS = ("All records", "Known offers", "Active", "Completed", "Failed", "Withdrawn")
PLACEMENT = {"accepted": "Active", "paid": "Completed", "withdrawn": "Withdrawn"}
RECEIPT = "Payment received: 9 Copper Pennies for 1 hour of work."


def trace(page):
    return page.evaluate("structuredClone(window.u3cTrace)")


def journal(page, raw, phase, status, *, pending=False, initial=False, file=None, traced=True):
    _, _, snapshot = inspect_graph(raw)
    owner = snapshot.get("nativeClearQuay")
    assert (owner["phase"] if owner else None) == phase
    actual_rows = [row for row in snapshot["sessionState"]["questJournal"]
                   if owner and row["id"] == owner["occurrenceId"]]
    assert len(actual_rows) == int(phase in ("accepted", "paid"))
    canonical = actual_rows[0] if actual_rows else None
    if canonical:
        category, label = ("active", "Accepted") if phase == "accepted" else ("completed", "Paid")
        assert (canonical["title"], canonical["category"], canonical["statusLabel"]) == (WORK, category, label)
    before = trace(page) if traced else None
    key(page, "Quests")
    panel = region(page, "Quests")
    record_group = panel.get_by_role("group", name="Journal records", exact=True)
    filter_group = panel.get_by_role("group", name="Filter journal records", exact=True)
    expect(filter_group.get_by_role("button")).to_have_text(list(FILTERS))
    for name in FILTERS:
        key(filter_group, name, "Space")
        expect(button(filter_group, name)).to_be_focused()
        expect(filter_group.get_by_role("button", pressed=True)).to_have_text(name)
        visible = phase is not None and name in ("All records", PLACEMENT[phase])
        all_work_cards = record_group.get_by_role("article").filter(has_text=WORK)
        expect(all_work_cards).to_have_count(int(visible))
        card = record_group.get_by_role("article", name="A Clear Quay commitment", exact=True)
        expect(card).to_have_count(int(visible))
        if visible:
            expect(card.get_by_text(f"A Clear Quay · {status}", exact=True)).to_be_visible()
            if canonical:
                expect(card.get_by_role("heading", name=WORK, exact=True)).to_have_count(1)
                expect(card.get_by_text(canonical["summary"], exact=True)).to_have_count(1)
                expect(card.get_by_text(f"{canonical['category'].title()} · {canonical['statusLabel']}",
                                        exact=True)).to_have_count(1)
            else:
                expect(card.get_by_role("heading", name=WORK, exact=True)).to_have_count(0)
            expect(card.get_by_role("button")).to_have_count(int(phase != "paid"))
        expect(record_group.get_by_text(RECEIPT, exact=True)).to_have_count(int(visible and phase == "paid"))
        expect(button(record_group, "View current surroundings")).to_have_count(
            int(initial or (visible and phase != "paid")))
        expect(record_group.get_by_text("A Clear Quay · Acceptance prepared, not saved.", exact=True)).to_have_count(int(initial))
        expect(button(page, "Save")).to_have_count(1)
        expect(region(page, "Action preview")).to_have_count(int(pending))
        if pending:
            expect(button(page, "Save")).to_be_enabled()
        else:
            expect(button(page, "Save")).to_be_disabled()
        if file and name == PLACEMENT.get(phase):
            capture(page, file)
        assert read_graph(page) == raw
        if traced:
            assert trace(page) == before
    return owner, canonical


def save(page, raw, label, phase, preceding_status, expected_verb):
    _, _, before = inspect_graph(raw)
    stage(page, label, WORK)
    request = trace(page)["preview"][-1]
    command = request["request"]["action"]["command"]
    assert command["kind"] == expected_verb
    owner, _ = journal(page, raw, phase, preceding_status, pending=True, initial=phase is None)
    if owner:
        assert command["occurrenceId"] == owner["occurrenceId"]
    prior_saves = len(trace(page)["save"])
    key(page, "Save")
    expect(button(page, "Save")).to_be_disabled(timeout=60000)
    expect(region(page, "Action preview")).to_have_count(0)
    actual = read_graph(page)
    old_head, _, _ = inspect_graph(raw)
    head, _, snapshot = inspect_graph(actual)
    assert head["revision"] == old_head["revision"] + 1
    assert head["intent"] == old_head["intent"]
    assert trace(page)["save"][prior_saves:] == [request]
    assert snapshot["nativeClearQuay"]["occurrenceId"] == command["occurrenceId"]
    earned = int(expected_verb == "complete")
    assert snapshot["clock"]["tick"] == before["clock"]["tick"] + earned
    currency = dict(before["playerState"]["currency"])
    currency["copper"] += 9 * earned
    assert snapshot["playerState"]["currency"] == currency
    return actual


def run(chromium, endpoint):
    def launch(folder):
        return chromium.launch_persistent_context(folder, executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                                                   viewport={"width": 1280, "height": 850})

    with TemporaryDirectory(prefix="lineage-u3cr1-ordinary-") as profile:
        with launch(profile) as context:
            page = context.pages[0]
            review["found"](page, endpoint)
            page.evaluate(review["TRACE"])
            raw = read_graph(page)
            journal(page, raw, None, "")
            raw = save(page, raw, "Accept assignment", None, "", "accept")
            first, first_row = journal(page, raw, "accepted", "Accepted assignment.",
                                       file="u3r1-confirmed-accepted")
            raw = save(page, raw, "Withdraw before work", "accepted", "Accepted assignment.", "withdraw")
            withdrawn, _ = journal(page, raw, "withdrawn", "Withdrawn before work.")
            assert first["occurrenceId"] == withdrawn["occurrenceId"]
            raw = save(page, raw, "Accept assignment", "withdrawn", "Withdrawn before work.", "accept")
            reaccepted, reaccepted_row = journal(page, raw, "accepted", "Accepted assignment.")
            assert reaccepted["occurrenceId"] == first["occurrenceId"] and reaccepted_row == first_row

            raw = perform(page, raw, "Accept quest", ("quest", "quest.ashen_reef_survey"),
                          "Projected journal: Soundings of Ashen Reef · Tracked", topic=OFFER, wfilter="Active")
            journal(page, raw, "accepted", "Assignment suspended while Soundings is active.",
                    file="u3r1-confirmed-suspended")
            key(page, "Home")
            expect(button(page, "Complete assigned work and report")).to_have_count(0)
            raw = perform(page, raw, "Travel to Ashen Reef", ("travel", "location.ashen_reef"),
                          "Projected destination: Ashen Reef", travel=True, qfilter="Active",
                          links=(review["PASSAGE"],), wfilter="Active")
            for shift in range(1, 5):
                raw = perform(page, raw, "Advance Ashen Reef survey shift", ("survey",),
                              f"Projected survey shifts: {shift} / 4", qfilter="Active",
                              links=(review["ANCHORAGE"],), wfilter="Active")
            raw = perform(page, raw, "Travel to Starfall Port", ("travel", "settlement.starfall_port"),
                          "Projected destination: Starfall Harbormaster's Office", travel=True,
                          qfilter="Active", links=(review["PASSAGE"],), wfilter="Active")
            raw = perform(page, raw, "Submit Soundings — 5 gold", ("turn_in",), "Projected wallet: 21g 8s 0c",
                          topic=review["REPORT"], qfilter="Active", links=(review["SUBMISSION"],), wfilter="Active")
            resumed, resumed_row = journal(page, raw, "accepted", "Accepted assignment.")
            assert resumed == reaccepted and resumed_row == first_row
            raw = save(page, raw, "Complete assigned work and report", "accepted", "Accepted assignment.", "complete")
            paid, paid_row = journal(page, raw, "paid", "Completed and paid.", file="u3r1-confirmed-paid")
            assert paid["occurrenceId"] == first["occurrenceId"]
            assert paid_row["summary"] == first_row["summary"]
            _, _, snapshot = inspect_graph(raw)
            assert snapshot["playerState"]["currency"] == {"gold": 21, "silver": 8, "copper": 9}
            assert snapshot["nativeSoundingsTurnIn"]["paymentGold"] == 5
            assert paid["result"]["tickAfter"] - paid["result"]["tickBefore"] == 1
            key(page, "Home")
            for label in ("Accept assignment", "Complete assigned work and report", "Submit Soundings — 5 gold"):
                expect(button(page, label)).to_have_count(0)
            archive = page.evaluate("""async () => {
              const {openCleanEpochAccountStore} = await import('/src/game-shell/cleanEpochAccountStore.ts');
              const store = await openCleanEpochAccountStore();
              try { return await store.exportArchive(); } finally { store.close(); }
            }""")
        with launch(profile) as context:
            page = context.pages[0]
            review["login"](page, endpoint)
            assert read_graph(page) == raw
            assert journal(page, raw, "paid", "Completed and paid.", traced=False) == (paid, paid_row)

    with TemporaryDirectory(prefix="lineage-u3cr1-archive-") as profile:
        with launch(profile) as context:
            page = context.pages[0]
            page.goto(endpoint)
            page.locator("summary").filter(has_text="Restore epoch backup").press("Enter")
            page.get_by_label("Choose epoch backup file").set_input_files(
                {"name": "u3cr1.json", "mimeType": "application/json", "buffer": archive.encode()})
            expect(page.get_by_role("option", name=re.compile("^" + ACCOUNT))).to_have_count(1, timeout=60000)
            review["login"](page, endpoint)
            assert read_graph(page) == raw
            assert journal(page, raw, "paid", "Completed and paid.", traced=False) == (paid, paid_row)
    head, envelope, _ = inspect_graph(raw)
    print("PASS supplemental accepted, pending withdrawal/reacceptance/completion, suspension, paid, cold and archive",
          json.dumps({"revision": head["revision"], "occurrence": paid["occurrenceId"],
                      "slotGeneration": head["intent"]["slotGenerationId"], "artifact": envelope["artifactId"],
                      "publication": envelope["publicationId"]}), flush=True)


if __name__ == "__main__":
    origin, = sys.argv[1:]
    assert origin == os.environ["LINEAGE_TASK_OWNED_ORIGIN"] and origin.startswith("http://127.0.0.1:")
    with sync_playwright() as playwright:
        run(playwright.chromium, origin)

"""Verify actual slot components and the current owner through disposable loopback profiles."""
import argparse
import hashlib
import json
import os
import re
import runpy
from importlib.metadata import version
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

MAIN_LABELS = ("Empty", "Fixture Hero", "Resume prepared campaign", "Campaign recovery pending",
               "Campaign closed", "Incompatible Save — Play unavailable",
               "Unsupported Save — Play unavailable", "Campaign unavailable")
LOAD_LABELS = ("Empty", "Ready To Load", "Prepared Campaign", "Recovery Pending",
               "Closed Campaign", "Incompatible Save Data", "Unsupported Save Version", "Campaign Unavailable")
CREATOR = "Character creation steps"
ACCOUNT = "T0-C Disposable Account"
FOUNDER = "Tern Vale"


def button(page, name):
    return page.get_by_role("button", name=name, exact=isinstance(name, str))


def main_row(page, number, label):
    return page.get_by_role("region", name="Characters", exact=True).get_by_role(
        "button", name=re.compile(rf"^{number}\s+{re.escape(label)}(?:$|\s)", re.I))


def load_row(page, number):
    return button(page, re.compile(rf"^Slot {number}(?:\s|$)", re.I))


def shot(page, out, name):
    page.screenshot(path=out / f"{name}.png", animations="disabled")


def events(page, expected):
    expect(page.get_by_test_id("slot-callbacks")).to_have_text(json.dumps(expected, separators=(",", ":")))


def component_witness(page, origin, out):
    page.goto(origin + "/tests/fixtures/t0c-legacy-slot-behavior.html", wait_until="domcontentloaded")
    rows = [main_row(page, n, label) for n, label in enumerate(MAIN_LABELS, 1)]
    expected = []
    for number, (label, row) in enumerate(zip(MAIN_LABELS, rows), 1):
        expect(row.get_by_text(label, exact=True)).to_be_visible()
        disabled = number in (6, 7)
        expect(row).to_have_attribute("tabindex", "-1" if disabled else "0")
        expect(row).to_have_attribute("aria-disabled", str(disabled).lower())
        if disabled:
            # Bypass Playwright's actionability check to exercise the component handlers themselves.
            row.dispatch_event("click")
            row.press("Enter")
            row.press("Space")
            events(page, expected)
        else:
            for activation in (lambda: row.click(), lambda: row.press("Enter"), lambda: row.press("Space")):
                activation()
                expected.append(["activate", f"slot-{number}"])
                events(page, expected)
        expect(row.get_by_role("button", name=re.compile(r"^Delete "))).to_have_count(int(number == 2))
    rows[4].focus()
    page.keyboard.press("Tab")
    expect(rows[7]).to_be_focused()
    shot(page, out, "component-main")

    button(page, "Delete Fixture Hero").click()
    expect(page.get_by_text("Remove Fixture Hero?", exact=True)).to_be_visible()
    events(page, expected)
    button(page, "Cancel").click()
    events(page, expected)

    button(page, "Load Game / Quick Save").click()
    load_selected = button(page, re.compile(r"^Load Selected Save"))
    expect(load_selected).to_be_disabled()
    for number, label in enumerate(LOAD_LABELS, 1):
        row = load_row(page, number)
        expect(row.get_by_text(label, exact=True)).to_be_visible()
        (row.click if number % 2 else lambda: row.press("Space"))()
        expected.append(["select", f"slot-{number}"])
        events(page, expected)
        delete = button(page, re.compile(r"^Delete (?:Selected|Incompatible) Save"))
        if number == 2:
            expect(load_selected).to_be_enabled()
            load_selected.press("Enter")
            expected.append(["load", "slot-2"])
        else:
            expect(load_selected).to_be_disabled()
        if number in (2, 6):
            expect(delete).to_be_enabled()
            delete.click()
            button(page, "Confirm Delete").press("Enter")
            expected.append(["delete", f"slot-{number}"])
        else:
            expect(delete).to_be_disabled()
        events(page, expected)
    expect(page.get_by_text("Campaign Unavailable. This address is not ready to load.", exact=False)).to_be_visible()
    shot(page, out, "component-load-unavailable")
    return {"main_labels": MAIN_LABELS, "load_labels": LOAD_LABELS, "callbacks": expected}


def owner_witness(page, origin, out):
    qa = runpy.run_path(str(Path(__file__).with_name("world-founder-entry-browser-qa.py")))
    classic = runpy.run_path(str(Path(__file__).with_name("new-ui-mainline-browser-qa.py")))
    qa["new_world"](page, origin, ACCOUNT, "T0-C Disposable Starfall")
    qa["finalization"](page, *FOUNDER.split())
    expect(button(page, FOUNDER)).to_be_visible(timeout=60000)
    page.goto(origin + "/?classicUi=1", wait_until="domcontentloaded")
    classic["classic_login"](page, ACCOUNT)
    assert page.evaluate("typeof window.worldOwnerReview === 'undefined'") is True
    classic["assert_version"](page, 9)

    snapshot = qa["snapshot"]
    baseline = snapshot(page)
    assert len(baseline) == 17
    head, = baseline["worldPlayableHeadsV9"]
    assert head["status"] == "published" and head["revision"] == 1
    assert len(baseline["artifacts"]) == len(baseline["controls"]) == len(baseline["slots"]) == 1
    account, = baseline["accounts"]

    def statuses():
        return page.evaluate("""async account => {
          const {openCleanEpochAccountStore} = await import('/src/game-shell/cleanEpochAccountStore.ts');
          const store = await openCleanEpochAccountStore();
          try {
            return (await store.listSlots(account)).slice(0, 2).map(slot => [slot.slotId, slot.status]);
          } finally {store.close();}
        }""", account["accountId"])

    assert statuses() == [["slot-1", "descendant_unsupported"], ["slot-2", "empty"]]
    assert snapshot(page) == baseline
    row = main_row(page, 1, "Campaign unavailable")
    expect(row.get_by_text("Campaign unavailable", exact=True)).to_be_visible()
    expect(row).to_have_attribute("aria-disabled", "false")
    expect(row).to_have_attribute("tabindex", "0")
    expect(row.get_by_role("button", name=re.compile("^Delete "))).to_have_count(0)
    expect(button(page, re.compile(r"^Continue .+ Legacy$"))).to_have_count(0)

    page.get_by_role("button", name="Load Game / Quick Save", exact=True).focus()
    page.keyboard.press("Tab")
    expect(row).to_be_focused()
    notice = page.get_by_role("alert")
    blocked = "Campaign data is unavailable: Slot is descendant_unsupported; resolve retained authority before continuing."
    for label, action in (("pointer", row.click), ("enter", lambda: row.press("Enter")),
                          ("space", lambda: row.press("Space"))):
        action()
        expect(notice).to_have_text(blocked)
        expect(page.get_by_role("navigation", name=CREATOR)).to_have_count(0)
        expect(button(page, "Inventory")).to_have_count(0)
        expect(row).to_have_count(0)
        assert snapshot(page) == baseline, f"Campaign graph changed after {label}"
        shot(page, out, f"owner-blocked-{label}")
        button(page, "Retry campaign data").click()
        classic["classic_login"](page, ACCOUNT)
        expect(row).to_be_visible()
        assert snapshot(page) == baseline, f"Campaign graph changed after retrying {label}"

    button(page, "Load Game / Quick Save").click()
    selected = load_row(page, 1)
    expect(selected.get_by_text("Campaign Unavailable", exact=True)).to_be_visible()
    selected.press("Space")
    expect(button(page, re.compile(r"^Load Selected Save"))).to_be_disabled()
    expect(button(page, re.compile(r"^Delete Selected Save"))).to_be_disabled()
    expect(page.get_by_text("No loadable local saves were found.", exact=False)).to_be_visible()
    assert snapshot(page) == baseline
    shot(page, out, "owner-load-unavailable")
    button(page, "Back").click()

    main_row(page, 2, "Empty").press("Enter")
    expect(page.get_by_role("navigation", name=CREATOR)).to_be_visible()
    assert snapshot(page) == baseline, "Opening an empty slot changed the account or campaign graph"
    shot(page, out, "owner-empty-creator")

    stages = page.get_by_role("navigation", name=CREATOR)
    finalize = stages.get_by_role("button", name=re.compile("Finalize$"))
    for _ in range(24):
        if finalize.is_enabled():
            break
        button(page, "Randomize Character").click()
    finalize.click()
    button(page, "Begin Journey").click()
    expect(button(page, "Inventory")).to_be_visible(timeout=45000)
    ready = snapshot(page)
    assert len(ready["artifacts"]) == len(ready["controls"]) == len(ready["slots"]) == 2
    assert ready["worldPlayableHeadsV9"] == baseline["worldPlayableHeadsV9"]
    assert all(row in ready["slots"] for row in baseline["slots"])
    assert statuses() == [["slot-1", "descendant_unsupported"], ["slot-2", "ready"]]

    page.goto(origin + "/?classicUi=1", wait_until="domcontentloaded")
    classic["classic_login"](page, ACCOUNT)
    before_continue = snapshot(page)
    button(page, re.compile(r"^Continue .+ Legacy$")).press("Enter")
    expect(button(page, "Inventory")).to_be_visible(timeout=45000)
    assert snapshot(page) == before_continue
    shot(page, out, "owner-continued-ready")

    return {
        "database_version": 9, "families": len(baseline),
        "founder_status": "descendant_unsupported", "empty_status": "empty", "classic_status": "ready",
        "blocked_inputs": ["pointer", "enter", "space"], "selected_unavailable_can_load_or_delete": False,
        "unchanged_graph_sha256": hashlib.sha256(json.dumps(
            baseline, sort_keys=True, separators=(",", ":")).encode()).hexdigest(),
        "unchanged_after": ["owner_reads", "blocked_pointer", "blocked_enter", "blocked_space",
                            "select_unavailable_in_load", "open_empty_creator"],
        "continue_selected_ready": True, "world_slot_preserved_after_classic_creation": True,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origin")
    parser.add_argument("evidence", type=Path)
    args = parser.parse_args()
    origin = urlsplit(args.origin)
    if (origin.scheme != "http" or origin.hostname != "127.0.0.1" or not origin.port
            or origin.path or origin.query or origin.fragment or origin.username or origin.password
            or args.origin != os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")):
        parser.error("Use the registered task-owned strict IPv4 loopback origin")
    args.evidence.mkdir(parents=True)
    executable = os.environ["CHROMIUM_EXECUTABLE"]
    with sync_playwright() as playwright:
        results = {"playwright": version("playwright")}
        for label, verify in (("components", component_witness), ("owner", owner_witness)):
            with TemporaryDirectory(prefix=f"lineage-t0c-{label}-") as profile:
                with playwright.chromium.launch_persistent_context(
                        profile, executable_path=executable, viewport={"width": 1440, "height": 1000}) as context:
                    page = context.pages[0]
                    page.set_default_timeout(12000)
                    page.on("pageerror", lambda error: print(f"Browser page error: {error}", flush=True))
                    cdp = context.new_cdp_session(page)
                    results["chromium"] = cdp.send("Browser.getVersion")["product"]
                    results[label] = verify(page, args.origin, args.evidence)
                    print(json.dumps({label: results[label]}), flush=True)
    (args.evidence / "results.json").write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

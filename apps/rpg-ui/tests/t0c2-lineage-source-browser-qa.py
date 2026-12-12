"""T0-C2 ordinary v9 retirement and separately staged owner-adapter evidence."""
import argparse
import hashlib
import json
import os
import re
import runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ACCOUNT = "T0-C2 Disposable"
DATABASE = "lineage.campaigns.epoch1"


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def empty_creator(page):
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


def witness(context, origin, output):
    base = runpy.run_path(str(Path(__file__).with_name("first-world-a3b-ui-browser-qa.py")))
    classic = runpy.run_path(str(Path(__file__).with_name("new-ui-mainline-browser-qa.py")))
    page = context.pages[0]
    page.goto(origin, wait_until="domcontentloaded")
    base["register"](page, ACCOUNT)
    page.goto(origin + "/?classicUi=1", wait_until="domcontentloaded")
    classic["classic_login"](page, ACCOUNT)
    classic["assert_version"](page, 9)
    assert page.evaluate("typeof window.worldOwnerReview === 'undefined'")
    before_creation = base["snapshot"](page)
    assert len(before_creation) == 17 and not before_creation["slots"]
    empty_creator(page)
    assert base["snapshot"](page) == before_creation
    button(page, "Begin Journey").click()
    expect(button(page, "Inventory")).to_be_visible(timeout=45000)
    playing = base["snapshot"](page)
    slot, = playing["slots"]
    envelope = json.loads(slot["raw"])
    assert envelope["snapshotFormatId"] == "lineage.save_snapshot.v3"
    record, = playing["accounts"][0]["profile"]["history"]["runRecords"]
    assert record["outcome"] == "active"
    page.once("dialog", lambda dialog: dialog.accept())
    button(page, "Retire Character").click()
    expect(page.get_by_text("Character Retired", exact=True)).to_be_visible(timeout=45000)
    retired = base["snapshot"](page)
    archived, = retired["accounts"][0]["profile"]["history"]["runRecords"]
    assert archived["characterId"] == record["characterId"]
    assert archived["outcome"] == "archived" and archived["archiveReason"] == "retired"
    assert not archived.get("inheritanceUsesRemaining", 0)
    assert not retired["slots"] and len(retired["terminalLifecycleRecoveries"]) == 1
    page.screenshot(path=output / "ordinary-retirement.png", animations="disabled")
    empty_creator(page)
    expect(button(page, "Heir Start")).to_have_count(0)
    expect(page.get_by_text("Lineage Start", exact=True)).to_have_count(0)
    assert base["snapshot"](page) == retired
    page.screenshot(path=output / "ordinary-no-eligible-source.png", animations="disabled")
    ordinary = {
        "database_version": 9, "families": 17, "first_campaign_format": envelope["snapshotFormatId"],
        "normal_retirement_result": archived["outcome"], "archive_reason": archived["archiveReason"],
        "inheritance_uses": archived.get("inheritanceUsesRemaining", 0), "heir_start_offered": False,
        "graph_unchanged_opening_second_creator": True,
        "archived_graph_sha256": hashlib.sha256(json.dumps(retired, sort_keys=True).encode()).hexdigest(),
    }
    print(json.dumps({"ordinary": ordinary}), flush=True)

    # Ordinary evidence ends at the unopened second campaign. The fixture deliberately
    # stages eligibility in the same disposable owner and never submits the UI draft.
    fixture = context.new_page()
    fixture.goto(origin + "/tests/fixtures/t0c2-lineage-source-authority.html", wait_until="domcontentloaded")
    target = fixture.locator("#result")
    expect(target).not_to_have_text("Running", timeout=45000)
    evidence = json.loads(target.inner_text())
    print(json.dumps({"owner_fixture": evidence}), flush=True)
    fixture.screenshot(path=output / "owner-fixture.png", animations="disabled")
    assert "error" not in evidence, evidence
    return {"ordinary": ordinary, "owner_fixture": evidence}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origin")
    parser.add_argument("evidence", type=Path)
    args = parser.parse_args()
    site = urlsplit(args.origin)
    if (site.scheme != "http" or site.hostname != "127.0.0.1" or not site.port
            or site.path or site.query or site.fragment or site.username or site.password
            or args.origin != os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")):
        parser.error("Use the registered task-owned strict IPv4 loopback server")
    args.evidence.mkdir(parents=True)
    with sync_playwright() as play, TemporaryDirectory(prefix="lineage-t0c2-") as profile:
        with play.chromium.launch_persistent_context(
                profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                viewport={"width": 1440, "height": 1000}) as context:
            result = witness(context, args.origin, args.evidence)
    (args.evidence / "results.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

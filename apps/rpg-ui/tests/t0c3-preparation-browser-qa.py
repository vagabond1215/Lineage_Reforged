"""Witness paired Legacy preparation metadata in the persisted native-v3 owner."""
import argparse
import json
import os
import runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ACCOUNT = "T0-C3A Disposable"
FIXTURE = "/tests/fixtures/t0c3-preparation-authority.html"


def read_phase(page, origin, phase, output):
    page.goto(f"{origin}{FIXTURE}?phase={phase}", wait_until="domcontentloaded")
    try:
        result = page.locator("#result")
        expect(result).not_to_have_text("Running", timeout=45000)
        evidence = json.loads(result.inner_text())
        print(json.dumps({phase: evidence}), flush=True)
        assert "error" not in evidence, evidence
        return evidence
    finally:
        page.screenshot(path=output / f"{phase}.png", animations="disabled")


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
    helpers = runpy.run_path(str(Path(__file__).with_name("first-world-a3b-ui-browser-qa.py")))
    results = {}
    with sync_playwright() as play, TemporaryDirectory(prefix="lineage-t0c3a-") as profile:
        for phase in ("prepare", "complete", "reopen"):
            with play.chromium.launch_persistent_context(
                    profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                    viewport={"width": 1440, "height": 1000}) as context:
                page = context.pages[0]
                if phase == "prepare":
                    page.goto(args.origin, wait_until="domcontentloaded")
                    helpers["register"](page, ACCOUNT)
                    assert page.evaluate("typeof window.worldOwnerReview === 'undefined'")
                    page.screenshot(path=args.evidence / "disposable-account.png", animations="disabled")
                results[phase] = read_phase(page, args.origin, phase, args.evidence)

    prepare, complete, reopen = (results[phase] for phase in ("prepare", "complete", "reopen"))
    assert prepare["attempt_id"] == complete["attempt_id"]
    assert prepare["preparation_fingerprint"] == complete["preparation_fingerprint"]
    assert prepare["prepared_graph_sha256"] == complete["prepared_graph_sha256"]
    assert complete["accepted_graph_sha256"] == reopen["accepted_graph_sha256"]
    assert complete["publication_id"] == reopen["publication_id"]
    assert complete["artifact_id"] == reopen["artifact_id"]
    assert complete["revision_after"] == reopen["revision"]
    (args.evidence / "results.json").write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

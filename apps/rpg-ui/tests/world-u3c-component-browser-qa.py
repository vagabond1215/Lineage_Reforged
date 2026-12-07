"""Interactive renderer fixture only. No account, gameplay owner, or accepted synthetic record."""
import os
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

LABELS = ["All records", "Known offers", "Active", "Completed", "Failed", "Withdrawn"]
TITLES = ["Signal station offer", "Keep the lamps burning during the long winter tide",
          "Finished crossing", "Missed tide", "Retained weather report", "Soundings duplicate A", "Soundings duplicate B"]
CATEGORIES = [TITLES, [TITLES[0], TITLES[5]], [TITLES[1], TITLES[6]], [TITLES[2]], [TITLES[3]], []]


def check(page, origin):
    errors, writes = [], []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("request", lambda req: writes.append(req.method) if req.method != "GET" else None)
    page.goto(origin + "/.u3c-journal-component.html")
    expect(page.locator("body")).to_have_attribute("data-validator", "baseline-admitted-corrupt-gear-refused")
    journal = page.get_by_role("region", name="Quests", exact=True)
    filters = journal.get_by_role("group", name="Filter journal records", exact=True)
    records = journal.get_by_role("group", name="Journal records", exact=True)
    work = records.get_by_role("article", name="A Clear Quay commitment")
    preview = page.get_by_role("region", name="Action preview")
    detail = page.get_by_role("region", name="Constructed detail")
    expect(detail.locator("p")).to_have_text(["Recorded conditions", "Recorded reward"])
    expect(detail.get_by_role("listitem")).to_have_text(["First retained objective", "Second retained objective"])
    expect(detail.get_by_role("button")).to_have_text("Back")

    def names():
        return records.get_by_role("button").all_text_contents()

    def select(label):
        button = filters.get_by_role("button", name=label, exact=True)
        button.press("Space")
        expect(button).to_be_focused()
        expect(filters.get_by_role("button", pressed=True)).to_have_text(label)
        expect(filters.get_by_role("button")).to_have_text(LABELS)

    def variant(name):
        page.evaluate("(name) => window.u3cFixture.set(name)", name)
        expect(page.get_by_role("main")).to_have_attribute("data-variant", name)

    for theme, dimensions in [("dark", (320, 700)), ("light", (844, 390))]:
        page.set_viewport_size(dict(zip(("width", "height"), dimensions)))
        page.evaluate("(theme) => document.documentElement.dataset.theme = theme", theme)
        for label, titles in zip(LABELS, CATEGORIES):
            select(label)
            assert records.get_by_role("heading").all_text_contents() == titles
            assert names() == []
            expect(work).to_have_count(0)
            if label == "All records":
                for line in ("Known offer · Reader’s watch (1/2)", "Active", "Completed · Signed / sealed", "Failed", "Quest record"):
                    expect(records.get_by_text(line, exact=True)).to_have_count(2 if line == "Active" else 1)
                assert not any("undefined" in value or "fixture_unknown_category" in value for value in records.locator("p").all_text_contents())
            if not titles:
                expect(records.get_by_text("No confirmed records in this view.", exact=True)).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        if output := os.getenv("U3C_SCREENSHOTS"):
            select("Failed")
            page.screenshot(path=str(Path(output) / f"u3c-component-{theme}.png"))

    select("Active")
    for name, status in [
        ("accepted", "Accepted assignment."),
        ("suspended", "Assignment suspended while Soundings is active."),
        ("unavailable", "Return to the eligible Starfall harbor context to continue."),
        ("completePending", "Accepted assignment."), ("withdrawPending", "Accepted assignment."),
    ]:
        variant(name)
        expect(filters.get_by_role("button", pressed=True)).to_have_text("Active")
        expect(work.get_by_text("A Clear Quay · " + status, exact=True)).to_be_visible()
        assert names() == ["View current surroundings"]
        expect(preview).to_have_count(int(name.endswith("Pending")))
    select("Withdrawn")
    for name in ("withdrawn", "reaccept"):
        variant(name)
        expect(work.get_by_text("A Clear Quay · Withdrawn before work.", exact=True)).to_be_visible()
        assert names() == ["View current surroundings"]
    for name in ("pending", "pendingNoLink"):
        variant(name)
        for label in LABELS:
            select(label)
            expect(records.get_by_text("A Clear Quay · Acceptance prepared, not saved.", exact=True)).to_be_visible()
            expect(work).to_have_count(0)
            expect(preview).to_have_count(1)
            assert names() == (["View current surroundings"] if name == "pending" else [])
    select("Completed")
    for name, count in (("paid", 1), ("noReceipt", 0)):
        variant(name)
        expect(work.get_by_text("A Clear Quay · Completed and paid.", exact=True)).to_be_visible()
        expect(work.get_by_text("Payment received: 9 Copper Pennies for 1 hour of work.", exact=True)).to_have_count(count)
        assert names() == []

    select("All records")
    variant("accepted")
    assert records.get_by_role("article").first.get_attribute("aria-label") == "A Clear Quay commitment"
    assert page.evaluate("window.u3cFixture.calls()") == []
    records.get_by_role("button", name="View current surroundings", exact=True).press("Enter")
    assert page.evaluate("window.u3cFixture.calls()") == ["Home"]
    variant("workOnly")
    expect(records.get_by_role("article")).to_have_count(1)
    expect(records.get_by_text("No confirmed quests or commitments are recorded.", exact=True)).to_have_count(0)
    select("Known offers")
    page.evaluate("window.u3cFixture.remount()")
    expect(filters.get_by_role("button", pressed=True)).to_have_text("All records")
    variant("empty")
    expect(records.get_by_text("No confirmed quests or commitments are recorded.", exact=True)).to_be_visible()
    assert page.evaluate("window.u3cFixture.intact()")
    assert page.evaluate("indexedDB.databases()") == []
    assert not errors and not writes, (errors, writes)
    print("PASS interactive renderer: six filters, exact visible categories, mounted updates, remount, confirmed and pending commitment, duplicate refusal to link, genuine native gear rejection, no owner or account writes")


if __name__ == "__main__":
    origin, = sys.argv[1:]
    assert origin == os.environ["LINEAGE_TASK_OWNED_ORIGIN"] and origin.startswith("http://127.0.0.1:")
    with sync_playwright() as p:
        with p.chromium.launch(executable_path=os.environ["CHROMIUM_EXECUTABLE"]) as browser:
            check(browser.new_page(), origin)

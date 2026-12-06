"""P3 acceptance from the ordinary loopback New UI entry in clean Chromium profiles."""
import argparse
import json
import os
import re
import runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


contextual = runpy.run_path(str(Path(__file__).with_name("world-contextual-actions.py")))
existing = runpy.run_path(str(Path(__file__).with_name("first-world-a3b-ui-browser-qa.py")))
button = existing["button"]
snapshot = existing["snapshot"]
register = existing["register"]
sign_in = existing["sign_in"]
library = existing["library"]
create_world = existing["creator"]
PASSWORD = existing["PASSWORD"]

ABORT_BEFORE_PUBLISH = """
const put = IDBObjectStore.prototype.put;
IDBObjectStore.prototype.put = function(value, ...args) {
  if (window.abortFounderPublication && this.name === 'worldPlayableHeadsV9' && value?.status === 'published') {
    window.abortFounderPublication = false;
    this.transaction.abort();
    throw new DOMException('Synthetic interruption before founder publication', 'AbortError');
  }
  return put.call(this, value, ...args);
};
"""


def new_world(page, origin, account, title):
    page.goto(origin, wait_until="domcontentloaded")
    expect(page.get_by_label("Display Name", exact=True)).to_be_visible(timeout=30000)
    assert page.evaluate("typeof window.worldOwnerReview === 'undefined'")
    register(page, account)
    library(page)
    create_world(page, title).click()
    expect(button(page, "Open World")).to_be_enabled(timeout=45000)
    button(page, "Open World").click()
    expect(page.get_by_role("heading", name="No characters in this World")).to_be_visible(timeout=45000)
    graph = snapshot(page)
    assert graph["worldPlayableHeadsV9"][0]["status"] == "empty"
    return {family: graph[family] for family in existing["PAIR"]}


def finalization(page, first, last):
    button(page, "Create Character").click()
    expect(page.locator("#swc-stage-title")).to_have_text("Lineage", timeout=45000)
    page.get_by_role("button", name="Next from Human").press("Enter")
    expect(page.locator("#swc-stage-title")).to_be_focused()
    page.get_by_label("First name", exact=True).fill(first)
    page.get_by_label("Last name", exact=True).fill(last)
    group = page.get_by_role("group", name="Eye color options", exact=False)
    if group.count() == 0:
        group = page.get_by_role("group", name="Eyes color options")
    swatch = group.get_by_role("button").last
    swatch.click()
    expect(swatch).to_have_attribute("aria-pressed", "true")
    button(page, "Next").click()
    for level, target in [("Continent", "The Myridian Chain"), ("Region", "Starfall Isle"), ("Settlement", "Starfall Port")]:
        choices = page.get_by_role("group", name=f"{level} selections")
        expect(choices.get_by_role("button", name=target, exact=True)).to_be_enabled()
        assert choices.locator("button.swc-card-target:enabled").count() == 1
        choices.get_by_role("button", name=target, exact=True).click()
        button(page, "Next").click()
    page.get_by_role("button", name=re.compile("Journey.s End")).click()
    button(page, "Next").click()
    expect(page.get_by_text("Traveler Bundle", exact=True)).to_be_visible()
    button(page, "Read Opening").click()
    expect(button(page, "Create Character")).to_be_disabled()
    button(page, "Survey the town approach").click()
    expect(button(page, "Create Character")).to_be_enabled()
    button(page, "Create Character").click()


def check_founder(page, genesis, full_name):
    expect(button(page, full_name)).to_be_visible(timeout=60000)
    graph = snapshot(page)
    assert {family: graph[family] for family in existing["PAIR"]} == genesis
    head, = graph["worldPlayableHeadsV9"]
    assert head["status"] == "published" and head["revision"] == 1
    assert head["clock"]["elapsedWorldSeconds"] == 0
    intent = head["intent"]
    raw = json.loads(intent["publication"]["artifactRaw"])
    founder = json.loads(raw["snapshot"])
    assert founder["playerState"]["playerId"] == intent["characterId"] == raw["characterId"]
    assert founder["playerState"]["coreData"]["playerName"] == full_name
    assert founder["playerState"]["coreData"]["backstoryId"] == "backstory.craftsmans_child"
    assert founder["playerState"]["location"]["settlementId"] == "settlement.starfall_port"
    assert founder["clock"]["tick"] == 0
    assert len(graph["artifacts"]) == len(graph["controls"]) == len(graph["slots"]) == 1
    button(page, full_name).click()
    button(page, "Continue").click()
    gameplay = page.locator("[data-world-gameplay='true']")
    expect(gameplay).to_be_visible(timeout=60000)
    expect(gameplay.get_by_role("heading", name="Current situation", exact=True)).to_be_visible()
    expect(gameplay.locator("header").get_by_text(full_name, exact=True)).to_be_visible()
    expect(button(page, "Save")).to_be_disabled()
    expect(button(page, "Quick Save")).to_have_count(0)
    expect(button(page, "Retire Character")).to_have_count(0)
    return graph, intent


def revise_account_with_owner(page, name):
    return page.evaluate("""async name => {
      const { openCleanEpochAccountStore } = await import('/src/game-shell/cleanEpochAccountStore.ts');
      const store = await openCleanEpochAccountStore();
      try {
        const [account] = await store.list();
        const result = await store.updateProfile(account.accountId, account.revision,
          { ...account.profile, displayName: name });
        return result.readback.revision;
      } finally { store.close(); }
    }""", name)


def authenticated_owner_call(page, password, action, attempt_id):
    return page.evaluate("""async ([password, action, attemptId]) => {
      const { openCleanEpochAccountStore } = await import('/src/game-shell/cleanEpochAccountStore.ts');
      const { CleanEpochAccountAdapter } = await import('/src/game-shell/cleanEpochAccountAdapter.ts');
      const store = await openCleanEpochAccountStore();
      try {
        const [account] = await store.list();
        const adapter = new CleanEpochAccountAdapter(store);
        const result = await adapter.signIn({ accountId: account.accountId, password, stayLoggedIn: false });
        if (result.status !== 'ready') throw new Error(result.message);
        const authorization = { adapter, session: result.value.session };
        const { world } = await store.reopenChronicleWorld(authorization);
        const scope = { worldInstanceId: world.worldInstanceId,
          expectedAccountGeneration: world.accountLifecycleGeneration, expectedWorldRevision: 0,
          sourceFingerprint: world.binding.sourceFingerprint, projectionFingerprint: world.projectionFingerprint };
        try { await store[action](authorization, scope, attemptId); return 'unexpected success'; }
        catch (error) { return error.code; }
      } finally { store.close(); }
    }""", [password, action, attempt_id])


def run(chromium, origin):
    def open_profile(profile, width=1280):
        return chromium.launch_persistent_context(profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                                                  viewport={"width": width, "height": 800})

    with TemporaryDirectory(prefix="lineage-p3-browser-") as profile:
        context = open_profile(profile)
        try:
            context.add_init_script(ABORT_BEFORE_PUBLISH)
            page = context.pages[0]
            genesis = new_world(page, origin, "P3 Founder", "P3 Starfall")
            page.evaluate("window.abortFounderPublication = true")
            finalization(page, "Discarded", "Wanderer")
            expect(page.get_by_role("heading", name="Founder creation pending")).to_be_visible(timeout=60000)
            discarded_id = snapshot(page)["worldPlayableHeadsV9"][0]["intent"]["attempt"]["attemptId"]
            page.once("dialog", lambda dialog: dialog.accept())
            button(page, "Discard Draft").click()
            expect(page.get_by_role("heading", name="No characters in this World")).to_be_visible(timeout=45000)
            assert not snapshot(page)["artifacts"]
            finalization(page, "Mara", "Soundinghand")
            graph, intent = check_founder(page, genesis, "Mara Soundinghand")
            assert intent["attempt"]["attemptId"] != discarded_id
            button(page, "Quests").click()
            expect(button(page, "Accept quest")).to_have_count(0)
            contextual["open_topic"](page, contextual["OFFER"])
            button(page, "Accept quest").click()
            expect(button(page, "Accept quest")).to_be_disabled()
            assert snapshot(page) == graph
            page.once("dialog", lambda dialog: dialog.accept())
            button(page, "Back to World Characters").click()
            expect(button(page, "Continue")).to_be_enabled()
            button(page, "Continue").click()
            expect(page.locator("[data-world-gameplay='true']")).to_be_visible(timeout=60000)
            button(page, "Quests").click()
            expect(button(page, "Accept quest")).to_have_count(0)
            contextual["open_topic"](page, contextual["OFFER"])
            expect(button(page, "Accept quest")).to_be_enabled()
            assert authenticated_owner_call(page, PASSWORD, "discardWorldFounder", intent["attempt"]["attemptId"]) == "stale_head"
            print("PASS normal New UI creation, Starfall restriction, discard, exact entry, session-only quest and immutable genesis")
        finally:
            context.close()

    with TemporaryDirectory(prefix="lineage-p3-recovery-") as profile:
        context = open_profile(profile)
        try:
            context.add_init_script(ABORT_BEFORE_PUBLISH)
            page = context.pages[0]
            genesis = new_world(page, origin, "P3 Recovery", "P3 Retained")
            page.evaluate("window.abortFounderPublication = true")
            finalization(page, "Cora", "Harborhand")
            expect(page.get_by_role("heading", name="Founder creation pending")).to_be_visible(timeout=60000)
            before = snapshot(page)
            retained = before["worldPlayableHeadsV9"][0]["intent"]
            assert not before["artifacts"]
            assert revise_account_with_owner(page, "P3 Recovery Revised") > retained["attempt"]["expectedAccountRevision"]
        finally:
            context.close()

        context = open_profile(profile, 320)
        try:
            page = context.pages[0]
            page.goto(origin, wait_until="domcontentloaded")
            sign_in(page, "P3 Recovery Revised")
            library(page)
            button(page, "Open World").click()
            expect(page.get_by_text(re.compile("The account changed. Finish creation"))).to_be_visible(timeout=45000)
            existing["width_check"](page)
            assert authenticated_owner_call(page, PASSWORD, "recoverWorldFounder", "stale-attempt") == "stale_head"
            button(page, "Finish Creation").click()
            _, published = check_founder(page, genesis, "Cora Harborhand")
            assert published["characterId"] == retained["characterId"]
            assert published["publication"]["artifactRaw"] == retained["publication"]["artifactRaw"]
            assert published["slotGenerationId"] == retained["slotGenerationId"]
            assert published["attempt"]["expectedAccountRevision"] > retained["attempt"]["expectedAccountRevision"]
            print("PASS 320px roster and fresh-process recovery of the same founder after an owner-verified account revision change")
        finally:
            context.close()

        context = open_profile(profile)
        try:
            page = context.pages[0]
            page.goto(origin, wait_until="domcontentloaded")
            sign_in(page, "P3 Recovery Revised")
            library(page)
            button(page, "Open World").click()
            _, reopened = check_founder(page, genesis, "Cora Harborhand")
            assert reopened == published
            print("PASS fresh-process roster Continue opens the exact published founder")
        finally:
            context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    origin = parser.parse_args().origin
    endpoint = urlsplit(origin)
    assert origin == os.environ.get("LINEAGE_TASK_OWNED_ORIGIN") and endpoint.scheme == "http"
    assert endpoint.hostname == "127.0.0.1" and endpoint.port and not (endpoint.path or endpoint.query or endpoint.fragment)
    with sync_playwright() as playwright:
        run(playwright.chromium, origin)

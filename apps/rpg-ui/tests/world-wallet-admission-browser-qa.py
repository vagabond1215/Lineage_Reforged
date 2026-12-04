"""Observe current native wallet admission in disposable IndexedDB, without a credit command."""
import argparse
import json
import os
import runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


entry = runpy.run_path(str(Path(__file__).with_name("world-founder-entry-browser-qa.py")))

PROBE = """async ([password, repository]) => {
  const shell = '/src/game-shell/';
  const { openCleanEpochAccountStore } = await import(shell + 'cleanEpochAccountStore.ts');
  const { CleanEpochAccountAdapter } = await import(shell + 'cleanEpochAccountAdapter.ts');
  const { openCampaignIndexedDbStore } = await import(shell + 'campaignIndexedDbStore.ts');
  const { buildNativeGearArtifactPublication, readNativeFreshSaveSnapshot, isNativeFreshSaveSnapshot } =
    await import(shell + 'saveManager.ts');
  const { worldProgressFingerprint } = await import(shell + 'worldGameplayProgress.ts');
  const { isNativeTargetCampaignSnapshot } =
    await import('/@fs/' + repository + '/packages/engines/game-engine/src/native-campaign-rules.ts');
  const { getCurrentPlayerTravelLocationId } =
    await import('/@fs/' + repository + '/packages/engines/game-engine/src/player-travel-rules.ts');
  const { serializeSnapshot } = await import('/@fs/' + repository + '/packages/shared/persistence/src/index.ts');
  const fail = message => { throw new Error(message); };
  const check = (condition, message) => { if (!condition) fail(message); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const sameWallet = (a, b) => a && Object.keys(a).length === 3 &&
    ['gold', 'silver', 'copper'].every(key => a[key] === b[key]);
  const describe = error => ({ refused: error.code ?? error.name, message: error.message });
  const observe = async fn => {
    try { return await fn(); } catch (error) { return describe(error); }
  };
  const worldStore = await openCleanEpochAccountStore();
  try {
    const [account] = await worldStore.list();
    const adapter = new CleanEpochAccountAdapter(worldStore);
    const auth = await adapter.signIn({ accountId: account.accountId, password, stayLoggedIn: false });
    check(auth.status === 'ready', 'Disposable owner could not sign in');
    const authority = { adapter, session: auth.value.session };
    const { world } = await worldStore.reopenChronicleWorld(authority);
    const scope = { worldInstanceId: world.worldInstanceId, expectedAccountGeneration: world.accountLifecycleGeneration,
      expectedWorldRevision: 0, sourceFingerprint: world.binding.sourceFingerprint,
      projectionFingerprint: world.projectionFingerprint };
    const read = await worldStore.readWorldFounder(authority, scope);
    check(read.status === 'ready', 'The retained founder source is unavailable');
    const originalArchive = await worldStore.exportArchive();
    const source = read.loaded.snapshot;
    const wallet = { gold: 16, silver: 8, copper: 0 };
    check(sameWallet(source.playerState.currency, wallet), 'Historical founder grant changed');

    const probeFixture = async (label, currency) => {
      const snapshot = structuredClone(source);
      if (currency === undefined) delete snapshot.playerState.currency;
      else snapshot.playerState.currency = currency;
      const serialized = serializeSnapshot(snapshot);
      const encodedPlayer = JSON.parse(serialized).playerState;
      const row = { label, encodedWallet: encodedPlayer.currency ?? null,
        walletPresent: Object.hasOwn(encodedPlayer, 'currency'), engine: isNativeTargetCampaignSnapshot(snapshot),
        admission: await isNativeFreshSaveSnapshot(snapshot),
        reader: await observe(async () => { await readNativeFreshSaveSnapshot(serialized); return 'accepted'; }) };
      const publication = await observe(() => buildNativeGearArtifactPublication(snapshot, 'slot-1', {
        artifactId: 'artifact.wallet.fixture', generationId: 'generation.wallet.fixture',
        publicationId: 'publication.wallet.fixture', savedAt: '2026-12-04T12:00:00Z', expectedHead: null,
      }));
      if (publication.refused) return { ...row, builder: publication, store: 'not reached' };
      const envelope = JSON.parse(publication.artifactRaw);
      row.builder = 'accepted';
      row.fundsLabel = envelope.metadata.fundsLabel;
      const name = 'lineage.w1a.wallet.fixture.' + crypto.randomUUID();
      const writer = await openCampaignIndexedDbStore({ name });
      try { row.store = await observe(async () => (await writer.publish(publication)).status); }
      finally { writer.close(); }
      if (row.store === 'committed') {
        const reader = await openCampaignIndexedDbStore({ name });
        try {
          const stored = await reader.read(publication.accountId, publication.campaignId, 'slot-1');
          check(stored.artifactRaw === publication.artifactRaw && stored.slotRaw === publication.artifactRaw,
            'Stored fixture bytes differed from the submitted artifact');
          row.durableWallet = (await readNativeFreshSaveSnapshot(JSON.parse(stored.artifactRaw).snapshot)).playerState.currency;
        } finally { reader.close(); }
      }
      return row;
    };

    const valid = [];
    for (const copper of [0, 7, 9, 12, 16, 20]) {
      const expected = { ...wallet, copper };
      const row = await probeFixture('copper=' + copper, expected);
      check(row.engine && row.admission && row.reader === 'accepted' && row.store === 'committed' &&
        sameWallet(row.durableWallet, expected) && row.fundsLabel === ('16g 8s' + (copper ? ' ' + copper + 'c' : '')),
        'Valid physical wallet failed at copper=' + copper);
      valid.push(row);
    }
    const malformed = [];
    for (const denom of ['gold', 'silver', 'copper']) {
      for (const [type, value] of [
        ['missing', undefined], ['negative', -1], ['fractional', 1.5], ['string', '16'], ['null', null], ['boolean', true],
        ['NaN', NaN], ['Infinity', Infinity], ['negative Infinity', -Infinity], ['unsafe', Number.MAX_SAFE_INTEGER + 1],
      ]) {
        const fixture = { ...wallet, [denom]: value };
        if (type === 'missing') delete fixture[denom];
        malformed.push(await probeFixture(denom + ' ' + type, fixture));
      }
    }
    malformed.push(await probeFixture('missing wallet', undefined));
    malformed.push(await probeFixture('null wallet', null));
    const max = Number.MAX_SAFE_INTEGER;
    const addition = [7, max - 9, max - 8, max].map(copper => ({ copper,
      candidate: copper + 9, safe: Number.isSafeInteger(copper + 9),
      exactDelta: BigInt(copper) + 9n === BigInt(copper + 9) }));
    check(addition[0].candidate === 16 && addition[1].safe && !addition[2].safe && !addition[3].safe,
      'Checked addition bounds changed');

    const head = { artifactId: read.receipt.artifactId, publicationId: read.receipt.publicationId,
      revision: read.receipt.campaignRevision };
    const request = { publicationId: 'world.save.' + crypto.randomUUID(), worldRevision: read.worldRevision,
      characterId: read.receipt.characterId, artifactId: head.artifactId, sourcePublicationId: head.publicationId,
      accountRevision: read.accountRevision, action: { kind: 'w1_complete', occurrenceId: 'fixture.quay' } };
    const unsupported = await observe(() => worldStore.saveWorldProgress(authority, scope, request));
    check(unsupported.refused === 'conflict', 'Unexpected World admission result for unsupported work');
    const quest = { ...request, action: { kind: 'quest', id: 'quest.ashen_reef_survey' } };
    const extra = { ...quest, action: { ...quest.action, copper: 9, occurrenceId: 'fixture.quay' } };
    const preview = await worldStore.previewWorldProgress(authority, scope, extra);
    check(worldProgressFingerprint(quest) === worldProgressFingerprint(extra) &&
      sameWallet(preview.snapshot.playerState.currency, wallet), 'Old command extra-field behavior changed');

    const altered = structuredClone(source);
    altered.playerState.currency.copper = 16;
    const publication = await buildNativeGearArtifactPublication(altered, read.receipt.slotId, {
      artifactId: 'artifact.' + crypto.randomUUID(), generationId: 'generation.' + crypto.randomUUID(),
      publicationId: request.publicationId, savedAt: '2026-12-04T12:00:00Z', expectedHead: head,
      expectedSlotAddress: { artifactId: head.artifactId, publicationId: head.publicationId },
    });
    const projected = JSON.parse(JSON.parse(publication.artifactRaw).snapshot);
    const payloadFingerprint = JSON.stringify({ slotId: read.receipt.slotId, capturedAtTick: projected.capturedAtTick,
      characterAchievementIds: projected.playerState.achievements.unlocked.map(item => item.achievementId) });
    const bypass = await observe(() => worldStore.publishDescendant({ publication, expectedAccountRevision: read.accountRevision,
      sourceSlotId: read.receipt.slotId, sourceArtifactId: head.artifactId, sourcePublicationId: head.publicationId,
      sourceSnapshotRaw: JSON.stringify(source),
      consumerPlans: ['active_history', 'account_achievements', 'legacy_rewards', 'last_played'].map(kind => ({ kind, payloadFingerprint })),
    }));
    check(bypass.refused === 'conflict' && bypass.message.includes('World-bound owner'),
      'Changed wallet must reach and fail the World-bound gate');
    const afterArchive = JSON.parse(await worldStore.exportArchive());
    check(same(JSON.parse(originalArchive).families, afterArchive.families), 'Owner graph changed during the denial probes');
    const reefFixture = structuredClone(source);
    reefFixture.playerState.location.siteLabel = 'Survey Anchorage';
    const locality = { founderSite: source.playerState.location.siteLabel,
      founderTravelId: getCurrentPlayerTravelLocationId(source), reefFixtureTravelId: getCurrentPlayerTravelLocationId(reefFixture) };
    check(locality.founderTravelId === 'settlement.starfall_port' && locality.reefFixtureTravelId === 'location.ashen_reef',
      'Starfall and reef must resolve as distinct travel localities');
    return { valid, malformed, addition, locality, world: { unsupported, bypass, legacyFingerprint: worldProgressFingerprint(quest),
      extraFieldsIgnored: true, archiveFamiliesUnchanged: true } };
  } finally { worldStore.close(); }
}"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    origin = parser.parse_args().origin
    endpoint = urlsplit(origin)
    assert origin == os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")
    assert endpoint.scheme == "http" and endpoint.hostname == "127.0.0.1" and endpoint.port
    assert not (endpoint.path or endpoint.query or endpoint.fragment or endpoint.username or endpoint.password)
    with sync_playwright() as playwright, TemporaryDirectory(prefix="lineage-w1a-wallet-") as profile:
        browser = playwright.chromium.launch_persistent_context(profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"])
        try:
            page = browser.pages[0]
            genesis = entry["new_world"](page, origin, "W1-A Wallet Probe", "W1-A Disposable Starfall")
            entry["finalization"](page, "Mara", "Coinwitness")
            entry["check_founder"](page, genesis, "Mara Coinwitness")
            repository = Path(__file__).resolve().parents[3].as_posix()
            print(json.dumps(page.evaluate(PROBE, [entry["PASSWORD"], repository]), ensure_ascii=True, sort_keys=True))
        finally:
            browser.close()


if __name__ == "__main__":
    main()

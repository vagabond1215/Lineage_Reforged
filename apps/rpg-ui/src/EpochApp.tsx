import { useEffect, useReducer, useRef, useState } from 'react';
import { hasPendingNormalDefeat } from '../../../packages/engines/game-engine/src/normal-defeat.js';
import { resolveLegacyPreparationSelection } from '../../../packages/engines/game-engine/src/legacy-unlocks.js';
import type { CampaignSessionControl } from '../../../packages/engines/game-engine/src/campaign-session.js';
import type { SaveSnapshot } from '../../../packages/shared/types/src/index.js';
import { InGameShell } from './game-shell/InGameShell';
import { readNativeEpochAppSession } from './game-shell/nativeEpochAppSession.js';
import { saveNativeSelectedSession } from './game-shell/nativeSelectedSession.js';
import { retireNativeSelectedSession } from './game-shell/nativeSelectedTerminal.js';
import { applyNativeSelectedQuest, applyNativeSelectedTravel, advanceNativeSelectedSurvey,
  advanceNativeSelectedSoundingsTurnIn,
  createNativeSelectedQuestCommand, createNativeSelectedTravelCommand } from './game-shell/nativeSelectedGameplay.js';
import { advanceNativeSelectedExploration, admitNativeSelectedEncounter,
  applyNativeSelectedCombatStep, createNativeSelectedCombatStep,
  createNativeSelectedEncounterAdmission } from './game-shell/nativeSelectedCombat.js';
import type { NativeCandidateAction, ClearQuayView } from './game-shell/NativeSelectedCandidatePanel.js';
import { resolveNativeClearQuay, type NativeClearQuayOwnerSource } from '../../../packages/engines/game-engine/src/native-clear-quay.js';
import { CLEAR_QUAY_TERMS_VERSION } from '../../../packages/engines/game-engine/src/native-clear-quay-record.js';
import { isNativeTargetCampaignSnapshot, type NativeFreshCampaignSnapshot } from '../../../packages/engines/game-engine/src/native-campaign-rules.js';
import { createDefaultCharacterCreationFormState, validateCharacterCreationForm,
  type CharacterCreationDraft } from './game-shell/characterCreationForm.js';
import { SelectedWorldCreator } from './game-shell/components/SelectedWorldCreator.js';
import { CharacterCreationScreen } from './game-shell/components/CharacterCreationScreen.js';
import { LoadGameScreen } from './game-shell/components/LoadGameScreen.js';
import { LocalAccountAccessScreen } from './game-shell/components/LocalAccountAccessScreen.js';
import { canSelectSplashUiVersion, hasWorldReviewOptIn, isAccountPresentationEnabled, isCompiledWorldReviewEntry,
  isWorldPresentationEnabled, primaryHostedEntry, splashUiVersionUrl, type SplashUiVersion } from './game-shell/accountPresentationGate.js';
import { WelcomeWorldPresentation } from './game-shell/components/WelcomeWorldPresentation.js';
import { WorldCharactersScreen } from './game-shell/components/WorldCharactersScreen.js';
import { confirmWorldCreation, projectWorldCard, projectWorldFounder, selectVerifiedWorld, worldFounderScope,
  type WorldAccountScope } from './game-shell/worldCreatorOwner.js';
import type { SelectedWorld, WorldCreationIntent, WorldCreationResult, WorldFounderRoster,
  WorldLibraryState } from './game-shell/worldPresentationState.js';
import { WORLD_FOUNDER_OPENING, type WorldFounderRequest } from './game-shell/worldFounderContract.js';
import { SOUNDINGS_QUEST, type WorldProgressRequest } from './game-shell/worldGameplayProgress.js';
import type { WorldPilotCreateInput } from './game-shell/world-source/pilot.js';
import { WelcomeScreen } from './game-shell/components/WelcomeScreen.js';
import { MainMenuScreen, type LauncherSectionId } from './game-shell/components/MainMenuScreen.js';
import { NoticeToast } from './game-shell/components/NoticeToast.js';
import { SettingsScreen } from './game-shell/components/SettingsScreen.js';
import { CleanEpochAccountAdapter, createEpochAccountId } from './game-shell/cleanEpochAccountAdapter.js';
import { CampaignStoreError } from './game-shell/campaignIndexedDbStore.js';
import { accountLifecycleGeneration, CLEAN_EPOCH_ARCHIVE_MAX_BYTES, CLEAN_EPOCH_SESSION_STORAGE_KEY, openCleanEpochAccountStore,
  retainedRecoverySnapshotVersion, type CleanEpochAccountStore,
  type CleanEpochSlotSummary } from './game-shell/cleanEpochAccountStore.js';
import { CleanEpochDescendantAdapter } from './game-shell/cleanEpochDescendantAdapter.js';
import { CleanEpochNormalDefeatRecoveryAdapter } from './game-shell/cleanEpochNormalDefeatRecoveryAdapter.js';
import { CleanEpochTerminalAdapter } from './game-shell/cleanEpochTerminalAdapter.js';
import { CleanEpochFirstCampaignAdapter } from './game-shell/cleanEpochFirstCampaignAdapter.js';
import { CleanEpochLauncherRead } from './game-shell/cleanEpochLauncherRead.js';
import { CleanEpochLegacyActionAdapter, type EpochLegacyAction } from './game-shell/cleanEpochLegacyActionAdapter.js';
import { resolveEligibleHeirSources } from './game-shell/runLifecycle.js';
import { verifyPassword, type LauncherAccountDeletionResult, type LauncherAuthResult,
  type LauncherRuntimeSession } from './game-shell/launcherAuthManager.js';
import { createAccountAccessState, gameShellReducer, getPreferredLoadSlotId, getPreferredSaveSlotId, isManualSaveSlotId,
  getSaveSlotLabel, SAVE_SLOT_ORDER, type GameShellNotice, type GameShellState, type ManualSaveSlotId,
  type SaveSlotId, type SaveSlotSummary } from './game-shell/state.js';

type Services = { owner: CleanEpochAccountStore; accounts: CleanEpochAccountAdapter;
  launcher: CleanEpochLauncherRead; first: CleanEpochFirstCampaignAdapter; descendant: CleanEpochDescendantAdapter;
  normalDefeat: CleanEpochNormalDefeatRecoveryAdapter; legacy: CleanEpochLegacyActionAdapter;
  terminal: CleanEpochTerminalAdapter };
type Address = { artifactId: string; publicationId: string };
type MenuDeletionSource = { slotGenerationId: string; address: Address };
type Inventory = { account: Awaited<ReturnType<CleanEpochAccountStore['readSelected']>> & {};
  slots: CleanEpochSlotSummary[] };
type ThemePreference = 'system' | 'dark' | 'light';
const THEME_KEY = 'cataclysm-rpg.theme-mode';
const TIME_KEY = 'cataclysm-rpg.launcher-time-settings.v1';
declare const __LINEAGE_WORLD_OWNER_REVIEW_BUILD__: boolean;

function readTheme(): ThemePreference {
  try { const value = window.localStorage.getItem(THEME_KEY);
    return value === 'dark' || value === 'light' || value === 'system' ? value : 'system'; }
  catch { return 'system'; }
}
function readTime(): { timeZone: string; hourFormat: '12' | '24' } {
  try { const value = JSON.parse(window.localStorage.getItem(TIME_KEY) ?? 'null');
    if (typeof value?.timeZone === 'string' && (value.hourFormat === '12' || value.hourFormat === '24')) return value; }
  catch { /* Optional presentation preference. */ }
  return { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', hourFormat: '12' };
}
function formatClock(now: Date, timeZone: string, hourFormat: '12' | '24'): string {
  try { return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit',
    hour12: hourFormat === '12', timeZone }).format(now); }
  catch { return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit',
    hour12: hourFormat === '12', timeZone: 'UTC' }).format(now); }
}

const blockedNotice = (detail: string): GameShellNotice => ({ tone: 'warning', title: 'Campaign Data Unavailable', detail });
const heldNotice = (action: string): GameShellNotice => ({ tone: 'warning', title: `${action} Unavailable`,
  detail: 'This account or campaign action awaits the G9 lifecycle owner. Your campaign data was not changed.' });

export function slotSummaries(raw: CleanEpochSlotSummary[], nativeCandidate = false): SaveSlotSummary[] {
  const byId = new Map(raw.map(slot => [slot.slotId, slot]));
  if (byId.size !== SAVE_SLOT_ORDER.length) throw new Error('Epoch slot inventory is incomplete.');
  return SAVE_SLOT_ORDER.map(slot => {
    const read = byId.get(slot.id);
    if (!read) throw new Error(`Epoch slot ${slot.id} is missing.`);
    const metadata = read.metadata;
    const formatStatus = nativeCandidate && read.status === 'ready' && metadata
      ? metadata.snapshotVersion === 'lineage.save_snapshot.v3' ? 'ready'
        : metadata.snapshotVersion === 'lineage.save_snapshot.v2' ? 'incompatible' : 'unsupported'
      : read.status;
    const ready = formatStatus === 'ready' && metadata !== null;
    if (read.status === 'ready' && !metadata) throw new Error(`Ready slot ${slot.id} lacks metadata.`);
    return { ...slot, status: formatStatus,
      hasSave: ready, metadata, playerName: metadata?.characterName ?? null,
      lineageLabel: metadata?.lineageLabel ?? null, sexLabel: metadata?.sexLabel ?? null,
      classLabel: metadata?.classLabel ?? null, backstoryLabel: metadata?.backstoryLabel ?? null,
      startingBundleLabel: metadata?.startingBundleLabel ?? null, level: metadata?.level ?? null,
      regionLabel: metadata?.regionLabel ?? null, settlementLabel: metadata?.settlementLabel ?? null,
      startingSettlementLabel: metadata?.startingSettlementLabel ?? null,
      currentLocationLabel: metadata?.currentLocationLabel ?? null, gold: metadata?.gold ?? null,
      fundsLabel: metadata?.fundsLabel ?? null, inGameDate: metadata?.inGameDate ?? null,
      lastSavedAt: metadata?.lastSavedAt ?? null, lastSavedLabel: metadata?.lastSavedAt ?? null,
      playtimeLabel: metadata ? `${metadata.totalPlayTicks} ticks` : null,
      capturedAtTick: metadata?.capturedAtTick ?? null, snapshotVersion: metadata?.snapshotVersion ?? null };
  });
}

function address(read: Awaited<ReturnType<CleanEpochAccountStore['readSlot']>>): Address | null {
  if (read.status === 'empty') return null;
  if (read.status !== 'ready') throw new Error(`Slot ${read.slotId} is ${read.status}; resolve retained authority first.`);
  return { artifactId: read.loaded.sessionControl.loadedArtifactId,
    publicationId: read.loaded.sessionControl.loadedPublicationId };
}

/** Native candidate admission must precede any legacy recovery writer. */
export async function admitBeforeRecovery<T extends { snapshot: { snapshotVersion: string } }>(
  nativeCandidate: boolean, loaded: T, recover: () => Promise<T>): Promise<T> {
  if (nativeCandidate) {
    if (loaded.snapshot.snapshotVersion !== 'lineage.save_snapshot.v3')
      throw new Error('This Save format is incompatible with the native-v3 candidate. Its data was not changed.');
    return loaded;
  }
  return recover();
}

/** Inventory recovery runs after a read-only retained-source admission pass. */
export async function recoverPendingInventory(next: Services, accountId: string,
  nativeCandidate: boolean): Promise<Inventory> {
  let result = await next.launcher.inventory(accountId);
  if (result.status === 'blocked') throw new Error(result.message);
  for (const slot of result.value.slots) {
    if (slot.status !== 'pending_consumers') continue;
    const attempt = await next.owner.readAttempt(accountId, slot.slotId);
    const firstRecovery = attempt ? await next.owner.readRecovery(accountId, slot.slotId) : null;
    if (firstRecovery?.status === 'accepted_pending_consumers') {
      if (nativeCandidate) {
        const version = retainedRecoverySnapshotVersion(attempt!.snapshotRaw, firstRecovery.envelopeRaw);
        if (version !== slot.metadata?.snapshotVersion)
          throw new Error(`Pending slot ${slot.slotId} format evidence disagrees.`);
        if (version !== 'lineage.save_snapshot.v3') continue;
      }
      const resumed = await next.first.resume(accountId, slot.slotId as ManualSaveSlotId);
      if (resumed.status === 'blocked') throw new Error(resumed.message);
    } else {
      // A pending head can make older source addresses appear pending too.
      const recovery = await next.owner.readCurrentDescendantRecovery(accountId, slot.slotId);
      if (!recovery) continue;
      if (nativeCandidate) {
        const version = retainedRecoverySnapshotVersion(recovery.sourceSnapshotRaw, recovery.envelopeRaw);
        if (version !== slot.metadata?.snapshotVersion)
          throw new Error(`Pending slot ${slot.slotId} format evidence disagrees.`);
        if (version !== 'lineage.save_snapshot.v3') continue;
      }
      const resumed = await next.descendant.resumeCurrent(accountId, slot.slotId);
      if (resumed.status === 'blocked') throw new Error(resumed.message);
    }
  }
  const terminal = await next.terminal.resumePending(accountId,
    nativeCandidate ? 'lineage.save_snapshot.v3' : undefined);
  if (terminal?.status === 'blocked') throw new Error(terminal.message);
  await next.owner.closePendingTerminalAddressesForAccount(accountId,
    nativeCandidate ? 'lineage.save_snapshot.v3' : undefined);
  result = await next.launcher.inventory(accountId);
  if (result.status === 'blocked') throw new Error(result.message);
  if (result.value.slots.some(slot => slot.status === 'pending_consumers' &&
      (!nativeCandidate || slot.metadata?.snapshotVersion === 'lineage.save_snapshot.v3')))
    throw new Error('Retained campaign publication remains pending after recovery.');
  return result.value;
}

export function shouldSelectNativeDevelopmentEntry(enabled: boolean, dev: boolean,
  hostname: string, pathname: string): boolean {
  return enabled && dev && (hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '[::1]') &&
    (pathname === '/' || pathname === '/index.html');
}

export function EpochApp({ candidateNativeV3 = false, stagingNativeV3 = false,
  developmentNativeV3 = false }:
  { candidateNativeV3?: boolean; stagingNativeV3?: boolean; developmentNativeV3?: boolean } = {}) {
  // The separately built staging entry enforces its exact origin before this component mounts.
  const { hostname, pathname, search } = window.location;
  const nativeDevelopmentEntry = shouldSelectNativeDevelopmentEntry(
    developmentNativeV3, import.meta.env.DEV, hostname, pathname);
  const hostedWorld = developmentNativeV3 && !stagingNativeV3 && !candidateNativeV3 &&
    primaryHostedEntry() === 'hosted';
  const nativeCandidate = hostedWorld || stagingNativeV3 || nativeDevelopmentEntry ||
    (candidateNativeV3 && import.meta.env.DEV &&
    window.location.pathname.endsWith('/native-selected-session-qa.html'));
  const compiledWorldEntry = developmentNativeV3 && !stagingNativeV3 && !candidateNativeV3 &&
    isCompiledWorldReviewEntry(import.meta.env.PROD, import.meta.env.MODE,
      typeof __LINEAGE_WORLD_OWNER_REVIEW_BUILD__ !== 'undefined' && __LINEAGE_WORLD_OWNER_REVIEW_BUILD__,
      hostname, pathname);
  // The named Vite serve mode defaults only the bare loopback development entry.
  const newUiDevelopmentDefault = nativeDevelopmentEntry && !stagingNativeV3 && !candidateNativeV3 &&
    import.meta.env.MODE === 'new-ui-development';
  const presentationSearch = newUiDevelopmentDefault && !search
    ? '?welcomeL1=1&accountPresentation=1&worldPresentation=1' : search;
  const worldOwnerEnabled = hostedWorld || ((compiledWorldEntry || newUiDevelopmentDefault) &&
    hasWorldReviewOptIn(presentationSearch) && new URLSearchParams(search).get('classicUi') !== '1');
  // Ephemeral, loopback-only QA opt-in. No account or Save preference is persisted.
  const welcomeEnabled = worldOwnerEnabled || (nativeCandidate && import.meta.env.DEV &&
    (hostname === '127.0.0.1' || hostname === 'localhost') &&
    new URLSearchParams(presentationSearch).get('welcomeL1') === '1');
  const accountPresentation = worldOwnerEnabled || isAccountPresentationEnabled(import.meta.env.DEV, welcomeEnabled, hostname, presentationSearch);
  const worldPresentation = worldOwnerEnabled || isWorldPresentationEnabled(import.meta.env.DEV, welcomeEnabled, hostname, presentationSearch);
  const splashUiVersionAvailable = canSelectSplashUiVersion(
    nativeDevelopmentEntry || compiledWorldEntry, hostname, stagingNativeV3, candidateNativeV3);
  const [state, dispatch] = useReducer(gameShellReducer, createAccountAccessState('create_first_account', [], null));
  const [boot, setBoot] = useState<'loading' | 'ready' | 'blocked'>('loading');
  const [blockDetail, setBlockDetail] = useState('');
  const [services, setServices] = useState<Services | null>(null);
  const [busy, setBusy] = useState(false);
  const [themePreference, setThemePreference] = useState<ThemePreference>(readTheme);
  const [timeSettings, setTimeSettings] = useState(readTime);
  const [launcherSection, setLauncherSection] = useState<LauncherSectionId>('characters');
  const [clockNow, setClockNow] = useState(() => new Date());
  const themeMode = themePreference === 'system' && window.matchMedia?.('(prefers-color-scheme: light)').matches
    ? 'light' : themePreference === 'light' ? 'light' : 'dark';
  const clockLabel = formatClock(clockNow, timeSettings.timeZone, timeSettings.hourFormat);
  const actionPending = useRef(false);
  const [worldInventory, setWorldInventory] = useState<WorldLibraryState>({ status: 'loading' });
  const [worldRoster, setWorldRoster] = useState<WorldFounderRoster>({ status: 'loading' });
  const [selectedFounderId, setSelectedFounderId] = useState<string | null>(null);
  const [worldCredentialVerified, setWorldCredentialVerified] = useState(false);
  const worldUiEpoch = useRef(0);
  const worldIntent = useRef<{ scope: WorldAccountScope; request: WorldPilotCreateInput } | null>(null);
  const accountIdForRegistration = useRef<string | null>(null);
  const sourceSlot = useRef<SaveSlotId | null>(null);
  const observedAccountRevision = useRef<number | null>(null);
  const worldSaveSource = useRef<Omit<WorldProgressRequest, 'publicationId' | 'action'> | null>(null);
  const stagedWorldSave = useRef<WorldProgressRequest | null>(null);
  const worldSaveOutcome = useRef<'retry' | 'reopen' | null>(null);
  const committedWorkRead = useRef<{ epoch: number; snapshot: NativeFreshCampaignSnapshot;
    source: NativeClearQuayOwnerSource } | null>(null);
  const clearWorldWorkSource = () => {
    worldSaveSource.current = null;
    stagedWorldSave.current = null;
    committedWorkRead.current = null;
    worldSaveOutcome.current = null;
  };
  const menuAccountRevision = useRef<number | null>(null);
  const observedAddresses = useRef<Partial<Record<SaveSlotId, Address | null>>>({});
  const menuDeletionSources = useRef<Partial<Record<SaveSlotId, MenuDeletionSource>>>({});
  const submittedAccountDeletion = useRef<{ key: string; requestId: string } | null>(null);
  const initializationGeneration = useRef(0);
  const activeOwner = useRef<CleanEpochAccountStore | null>(null);

  const block = (detail: string) => { setBlockDetail(detail); setBoot('blocked'); };
  const notice = (value: GameShellNotice) => dispatch({ type: 'SET_NOTICE', notice: value });
  const unsupported = (action: string) => notice(heldNotice(action));
  const failed = (title: string, detail: string) => notice({ tone: 'warning', title, detail });
  const deletionRequestId = (source: 'picker' | 'settings', intentId: string,
    accountId: string, revision: number, generation: number, password: string): string => {
    const key = JSON.stringify([source, intentId, accountId, revision, generation, password]);
    if (submittedAccountDeletion.current?.key !== key)
      submittedAccountDeletion.current = { key, requestId: crypto.randomUUID() };
    return submittedAccountDeletion.current.requestId;
  };
  const guarded = async <T,>(work: () => Promise<T>, fallback: T,
    validateSession = true): Promise<T> => {
    if (actionPending.current) return fallback;
    actionPending.current = true;
    setBusy(true);
    try {
      if (validateSession && state.screen !== 'ACCOUNT_ACCESS' && services)
        await services.accounts.validateSession(state.launcherSession);
      return await work();
    }
    catch (error) { block(error instanceof Error ? error.message : String(error)); return fallback; }
    finally { actionPending.current = false; setBusy(false); }
  };
  const captureMenuDeletionSources = async (next: Services, accountId: string,
    slots: CleanEpochSlotSummary[]) => {
    const captured: Partial<Record<SaveSlotId, MenuDeletionSource>> = {};
    for (const slot of slots) {
      if (slot.status !== 'ready') continue;
      const [read, pointer] = await Promise.all([
        next.owner.readSlot(accountId, slot.slotId),
        next.owner.readSlotGeneration(accountId, slot.slotId)
      ]);
      if (read.status !== 'ready' || !pointer || pointer.status !== 'published')
        throw new Error(`Ready slot ${slot.slotId} lost its deletion source.`);
      captured[slot.slotId] = { slotGenerationId: pointer.slotGenerationId,
        address: { artifactId: read.loaded.sessionControl.loadedArtifactId,
          publicationId: read.loaded.sessionControl.loadedPublicationId } };
    }
    menuDeletionSources.current = captured;
  };

  const inventory = (next: Services, accountId: string) =>
    recoverPendingInventory(next, accountId, nativeCandidate);

  const initialize = async () => {
    const generation = ++initializationGeneration.current;
    ++worldUiEpoch.current;
    clearWorldWorkSource();
    worldIntent.current = null;
    setWorldInventory({ status: 'loading' });
    setWorldCredentialVerified(false);
    activeOwner.current?.close();
    activeOwner.current = null;
    setServices(null);
    setBoot('loading');
    let owner: CleanEpochAccountStore | null = null;
    try {
      owner = await openCleanEpochAccountStore();
      if (generation !== initializationGeneration.current) { owner.close(); return; }
      const accounts = new CleanEpochAccountAdapter(owner);
      const next: Services = { owner, accounts, launcher: new CleanEpochLauncherRead(owner, accounts),
        first: new CleanEpochFirstCampaignAdapter(owner, nativeCandidate ? 'native_v3' : 'v2'),
        descendant: new CleanEpochDescendantAdapter(owner),
        normalDefeat: new CleanEpochNormalDefeatRecoveryAdapter(owner),
        legacy: new CleanEpochLegacyActionAdapter(owner),
        terminal: new CleanEpochTerminalAdapter(owner) };
      const selected = await next.launcher.bootstrap();
      if (selected.status === 'blocked') throw new Error(selected.message);
      if (selected.value.mode === 'pick_account') {
        dispatch({ type: 'SHOW_ACCOUNT_ACCESS', accessMode: selected.value.accounts.length ? 'pick_account' : 'create_first_account',
          accounts: selected.value.accounts, notice: null });
      } else {
        const found = await inventory(next, selected.value.inventory.account.accountId);
        menuAccountRevision.current = found.account.revision;
        await captureMenuDeletionSources(next, found.account.accountId, found.slots);
        dispatch({ type: welcomeEnabled ? 'SHOW_AUTHENTICATED_WELCOME' : 'SHOW_MAIN_MENU', launcherSession: selected.value.session,
          accountProfile: found.account.profile, slots: slotSummaries(found.slots, nativeCandidate), notice: null });
      }
      if (generation !== initializationGeneration.current) { owner.close(); return; }
      activeOwner.current = owner;
      setServices(next);
      setBoot('ready');
    } catch (error) {
      owner?.close();
      if (generation === initializationGeneration.current)
        block(error instanceof Error ? error.message : String(error));
    }
  };

  useEffect(() => {
    void initialize();
    return () => {
      ++initializationGeneration.current;
      ++worldUiEpoch.current;
      activeOwner.current?.close();
      activeOwner.current = null;
    };
  }, []);
  useEffect(() => { const timer = window.setInterval(() => setClockNow(new Date()), 1000);
    return () => window.clearInterval(timer); }, []);
  useEffect(() => { document.documentElement.dataset.theme = themeMode;
    document.documentElement.style.colorScheme = themeMode; }, [themeMode]);
  useEffect(() => { try { window.localStorage.setItem(THEME_KEY, themePreference); } catch { /* Optional preference. */ } }, [themePreference]);
  useEffect(() => { try { window.localStorage.setItem(TIME_KEY, JSON.stringify(timeSettings)); } catch { /* Optional preference. */ } }, [timeSettings]);

  const showMenu = async (session: LauncherRuntimeSession, accountId: string,
    message: GameShellNotice | ((found: Inventory) => GameShellNotice) | null = null,
    section?: LauncherSectionId) => {
    if (!services) throw new Error('Epoch owner is unavailable.');
    const found = await inventory(services, accountId);
    menuAccountRevision.current = found.account.revision;
    await captureMenuDeletionSources(services, accountId, found.slots);
    if (section) setLauncherSection(section);
    dispatch({ type: 'SHOW_MAIN_MENU', launcherSession: session, accountProfile: found.account.profile,
      slots: slotSummaries(found.slots, nativeCandidate), notice: typeof message === 'function' ? message(found) : message });
  };

  const showWelcomeAfterAuth = async (session: LauncherRuntimeSession, accountId: string,
    message: GameShellNotice) => {
    if (!services) throw new Error('Epoch owner is unavailable.');
    const found = await inventory(services, accountId);
    menuAccountRevision.current = found.account.revision;
    await captureMenuDeletionSources(services, accountId, found.slots);
    dispatch({ type: 'SHOW_AUTHENTICATED_WELCOME', launcherSession: session,
      accountProfile: found.account.profile, slots: slotSummaries(found.slots, nativeCandidate), notice: message });
  };

  const signIn = (options: { accountId: string; password: string; stayLoggedIn: boolean }): Promise<LauncherAuthResult> =>
    guarded(async () => {
      if (!services) throw new Error('Epoch owner is unavailable.');
      const result = await services.accounts.signIn(options);
      if (result.status === 'blocked') {
        if (result.code === 'invalid_credentials' || result.code === 'invalid_input') {
          failed('Could Not Sign In', result.message); return { ok: false, message: result.message };
        }
        throw new Error(result.message);
      }
      await (welcomeEnabled ? showWelcomeAfterAuth : showMenu)(result.value.session, result.value.account.accountId,
        { tone: 'success', title: 'Signed In', detail: `${result.value.account.profile.displayName} is signed in.` });
      return { ok: true, session: result.value.session, accountProfile: result.value.account.profile };
    }, { ok: false, message: 'Account operation is already pending or blocked.' });

  const createAccount = (options: { displayName: string; password: string; confirmPassword: string;
    stayLoggedIn: boolean }): Promise<LauncherAuthResult> => guarded(async () => {
      if (!services) throw new Error('Epoch owner is unavailable.');
      const accountId = accountIdForRegistration.current ?? createEpochAccountId();
      accountIdForRegistration.current = accountId;
      const result = await services.accounts.register({ ...options, accountId });
      if (result.status === 'blocked') {
        if (result.code === 'invalid_input') { failed('Could Not Create Account', result.message);
          return { ok: false, message: result.message }; }
        throw new Error(result.message);
      }
      accountIdForRegistration.current = null;
      await (welcomeEnabled ? showWelcomeAfterAuth : showMenu)(result.value.session, accountId,
        { tone: 'success', title: 'Account Created', detail: `${result.value.account.profile.displayName} is ready.` });
      return { ok: true, session: result.value.session, accountProfile: result.value.account.profile };
    }, { ok: false, message: 'Account operation is already pending or blocked.' });

  const captureAddresses = async (next: Services, accountId: string, activeSlotId: SaveSlotId) => {
    const ids = new Set<SaveSlotId>([activeSlotId, 'quick-save']);
    const captured: Partial<Record<SaveSlotId, Address | null>> = {};
    for (const id of ids) captured[id] = address(await next.owner.readSlot(accountId, id));
    observedAddresses.current = captured;
  };

  const enter = async (session: LauncherRuntimeSession, accountId: string, slotId: SaveSlotId,
    loaded?: { snapshot: SaveSnapshot; sessionControl: CampaignSessionControl }) => {
    if (!services) throw new Error('Epoch owner is unavailable.');
    const found = await inventory(services, accountId);
    const selected = loaded ?? (() => { throw new Error('Exact slot readback is required.'); })();
    await captureAddresses(services, accountId, slotId);
    const nativeSession = readNativeEpochAppSession({ snapshot: selected.snapshot,
      campaignSessionControl: selected.sessionControl, sourceSlotId: slotId,
      accountRevision: found.account.revision,
      observedSourceAddress: observedAddresses.current[slotId] });
    if (nativeCandidate && !nativeSession)
      throw new Error('This Save format is incompatible with the native-v3 candidate. Its data was not changed.');
    observedAccountRevision.current = found.account.revision;
    sourceSlot.current = slotId;
    dispatch({ type: 'ENTER_GAME', launcherSession: session, accountProfile: found.account.profile,
      slots: slotSummaries(found.slots, nativeCandidate), slotId, snapshot: selected.snapshot,
      campaignSessionControl: selected.sessionControl,
      notice: { tone: 'accent', title: 'Campaign Ready', detail: `${getSaveSlotLabel(slotId)} read back from the campaign store.` } });
  };

  const recoverLoaded = async (accountId: string, slotId: SaveSlotId, expectedAccountRevision: number,
    loaded: { snapshot: SaveSnapshot; sessionControl: CampaignSessionControl }) => {
    // The native selected review is read-only; v2 defeat recovery must never consume a v3 record.
    if (loaded.snapshot.snapshotVersion === 'lineage.save_snapshot.v3') return loaded;
    if (!services || !hasPendingNormalDefeat(loaded.snapshot)) return loaded;
    const recovered = await services.normalDefeat.recover({ accountId, sourceSlotId: slotId,
      destinationSlotId: slotId, expectedDestinationAddress: {
        artifactId: loaded.sessionControl.loadedArtifactId,
        publicationId: loaded.sessionControl.loadedPublicationId },
      expectedAccountRevision, snapshot: loaded.snapshot, control: loaded.sessionControl,
      receiptId: loaded.snapshot.normalDefeatReceipts?.find(receipt => receipt.posture === 'recovery_pending')?.receiptId ?? '' });
    if (recovered.status === 'blocked') throw new Error(recovered.message);
    return recovered.value.loaded;
  };

  const load = (session: LauncherRuntimeSession, accountId: string, slotId: SaveSlotId) =>
    guarded(async () => {
      if (!services) throw new Error('Epoch owner is unavailable.');
      const found = await inventory(services, accountId);
      const result = await services.launcher.load(accountId, found.account.revision, slotId);
      if (result.status === 'blocked') throw new Error(result.message);
      await enter(session, accountId, slotId,
        await admitBeforeRecovery(nativeCandidate, result.value.slot.loaded,
          () => recoverLoaded(accountId, slotId, result.value.account.revision, result.value.slot.loaded)));
    }, undefined);

  const activateSlot = (slotId: ManualSaveSlotId) => guarded(async () => {
    if (state.screen !== 'MAIN_MENU' || !services) return;
    const found = await inventory(services, state.accountProfile.accountId);
    const slot = found.slots.find(entry => entry.slotId === slotId);
    if (!slot) throw new Error('Selected slot is missing.');
    if (nativeCandidate && slot.status === 'ready' && slot.metadata?.snapshotVersion !== 'lineage.save_snapshot.v3')
      throw new Error('This Save format is incompatible with the native-v3 candidate. Its data was not changed.');
    if (slot.status === 'ready') {
      const result = await services.launcher.load(found.account.accountId, found.account.revision, slotId);
      if (result.status === 'blocked') throw new Error(result.message);
      await enter(state.launcherSession, found.account.accountId, slotId,
        await admitBeforeRecovery(nativeCandidate, result.value.slot.loaded,
          () => recoverLoaded(found.account.accountId, slotId, result.value.account.revision, result.value.slot.loaded)));
    } else if (slot.status === 'prepared') {
      const resumed = await services.first.resume(found.account.accountId, slotId);
      if (resumed.status === 'blocked') throw new Error(resumed.message);
      await enter(state.launcherSession, found.account.accountId, slotId, resumed.value.loaded);
    } else if (slot.status === 'empty') {
      dispatch({ type: 'OPEN_CHARACTER_CREATION', launcherSession: state.launcherSession,
        accountProfile: found.account.profile, slots: slotSummaries(found.slots, nativeCandidate),
        form: createDefaultCharacterCreationFormState(slotId), notice: null });
    } else throw new Error(`Slot is ${slot.status}; resolve retained authority before continuing.`);
  }, undefined);

  const createCampaign = (forceOverwrite: boolean, options?: { hasSelectableBackstories: boolean }) =>
    guarded(async () => {
      if (state.screen !== 'CHARACTER_CREATION' || !services) return;
      if (forceOverwrite) { unsupported('Overwrite'); return; }
      const validation = validateCharacterCreationForm(state.form, { accountProfile: state.accountProfile,
        ...(options ? { hasSelectableBackstories: options.hasSelectableBackstories } : {}) });
      if (!validation.isValid) { failed('Character Creation Incomplete', 'Complete the required fields first.'); return; }
      const found = await inventory(services, state.accountProfile.accountId);
      const slot = found.slots.find(entry => entry.slotId === state.form.saveSlotId);
      if (slot?.status !== 'empty' && slot?.status !== 'prepared') throw new Error('Creator slot is no longer empty or prepared.');
      const started = await services.first.start(state.accountProfile.accountId, state.form,
        options?.hasSelectableBackstories);
      if (started.status === 'blocked') throw new Error(started.message);
      await enter(state.launcherSession, state.accountProfile.accountId, state.form.saveSlotId, started.value.loaded);
    }, undefined);

  const save = (destinationSlotId: SaveSlotId) => guarded(async () => {
    if (state.screen !== 'IN_GAME' || !services) return;
    if (state.world) {
      const request = stagedWorldSave.current;
      if (!request || destinationSlotId !== state.activeSlotId || worldSaveOutcome.current === 'reopen') return;
      const { world, launcherSession: session } = state;
      const epoch = worldUiEpoch.current;
      try {
        const read = await services.owner.saveWorldProgress({ adapter: services.accounts, session },
          worldFounderScope(world), request);
        const account = await readWorldAccount(services, session, world.accountId, true);
        if (epoch !== worldUiEpoch.current || activeOwner.current !== services.owner) return;
        if (account.revision !== read.accountRevision)
          throw new CampaignStoreError('stale_head', 'The account changed during readback.');
        const roster = projectWorldFounder(read, world);
        const workResult = request.action.kind === 'clear_quay' && isNativeTargetCampaignSnapshot(read.loaded.snapshot)
          ? read.loaded.snapshot.nativeClearQuay : undefined;
        const detail = workResult?.phase === 'paid' && request.action.kind === 'clear_quay' &&
            request.action.command.kind === 'complete'
          ? 'A Clear Quay completed and saved. Nine Copper Pennies received for one hour of work.'
          : workResult?.phase === 'accepted' && request.action.kind === 'clear_quay'
            ? 'A Clear Quay acceptance saved.'
            : workResult?.phase === 'withdrawn' && request.action.kind === 'clear_quay'
              ? 'Withdrawal saved. No payment or work time.'
              : `World revision ${read.worldRevision} saved.`;
        rememberWorldSaveSource(read);
        setWorldRoster(roster);
        dispatch({ type: 'COMPLETE_IN_GAME_SAVE', launcherSession: session, accountProfile: account.profile,
          slots: state.slots, activeSlotId: read.receipt.slotId, snapshot: read.loaded.snapshot,
          campaignSessionControl: read.loaded.sessionControl,
          notice: { tone: 'success', title: 'World Saved', detail } });
      } catch (error) {
        if (epoch === worldUiEpoch.current && activeOwner.current === services.owner) {
          const reopen = error instanceof CampaignStoreError && (error.code === 'stale_head' || error.code === 'conflict');
          worldSaveOutcome.current = reopen ? 'reopen' : 'retry';
          const recovery = reopen
            ? 'Reopen the Character to verify the retained result.'
            : 'Save is not confirmed. Retry the same Save, or reopen the Character to verify the retained result.';
          failed('World Save Unavailable', `${error instanceof Error ? error.message : String(error)} ${recovery}`);
        }
      }
      return;
    }
    if (state.snapshot.snapshotVersion === 'lineage.save_snapshot.v3') {
      const session = readNativeEpochAppSession({ snapshot: state.snapshot,
        campaignSessionControl: state.campaignSessionControl, sourceSlotId: sourceSlot.current,
        accountRevision: observedAccountRevision.current,
        observedSourceAddress: sourceSlot.current
          ? observedAddresses.current[sourceSlot.current] : undefined });
      if (!session || !nativeCandidate)
        throw new Error('Native v3 Save is held until the selected gameplay and recovery route is activated.');
      const destination = observedAddresses.current[destinationSlotId];
      if (destination === undefined)
        throw new Error('Destination address was not observed when this native session loaded.');
      const result = await saveNativeSelectedSession(services.owner, session,
        destinationSlotId, destination);
      if (result.status === 'blocked') throw new Error(result.message);
      const found = await inventory(services, state.accountProfile.accountId);
      await captureAddresses(services, state.accountProfile.accountId, destinationSlotId);
      observedAccountRevision.current = found.account.revision;
      sourceSlot.current = destinationSlotId;
      dispatch({ type: 'COMPLETE_IN_GAME_SAVE', launcherSession: state.launcherSession,
        accountProfile: found.account.profile, slots: slotSummaries(found.slots, nativeCandidate),
        activeSlotId: destinationSlotId, snapshot: result.session.snapshot as unknown as SaveSnapshot,
        campaignSessionControl: result.session.control as unknown as CampaignSessionControl,
        notice: { tone: 'success', title: 'Game Data Saved',
          detail: `Saved to ${getSaveSlotLabel(destinationSlotId)} and verified its exact ready address.` } });
      return;
    }
    const defeatPending = hasPendingNormalDefeat(state.snapshot);
    const sourceSlotId = sourceSlot.current;
    const expectedDestinationAddress = observedAddresses.current[destinationSlotId];
    if (!sourceSlotId || expectedDestinationAddress === undefined)
      throw new Error('Destination address was not captured when this session was loaded.');
    const accountId = state.accountProfile.accountId;
    const expectedAccountRevision = observedAccountRevision.current;
    if (expectedAccountRevision === null) throw new Error('Session account revision was not captured.');
    const result = defeatPending ? await services.normalDefeat.recover({ accountId, sourceSlotId,
      destinationSlotId, expectedDestinationAddress, expectedAccountRevision,
      snapshot: state.snapshot, control: state.campaignSessionControl,
      receiptId: state.snapshot.normalDefeatReceipts?.find(receipt => receipt.posture === 'recovery_pending')?.receiptId ?? '' })
      : await services.descendant.save({ accountId, sourceSlotId, destinationSlotId,
        expectedDestinationAddress, expectedAccountRevision,
        snapshot: state.snapshot, control: state.campaignSessionControl });
    if (result.status === 'blocked') throw new Error(result.message);
    const found = await inventory(services, accountId);
    await captureAddresses(services, accountId, state.activeSlotId);
    observedAccountRevision.current = found.account.revision;
    sourceSlot.current = destinationSlotId;
    dispatch({ type: 'COMPLETE_IN_GAME_SAVE', launcherSession: state.launcherSession,
      accountProfile: found.account.profile, slots: slotSummaries(found.slots, nativeCandidate), activeSlotId: state.activeSlotId,
      snapshot: result.value.loaded.snapshot, campaignSessionControl: result.value.loaded.sessionControl,
      notice: { tone: 'success', title: defeatPending ? 'Defeat Recovery Saved' : 'Game Data Saved',
        detail: `Saved to ${getSaveSlotLabel(destinationSlotId)} and verified its exact ready address.` } });
  }, undefined);

  const nativeAction = (action: NativeCandidateAction) => void guarded(async () => {
    if (state.screen !== 'IN_GAME' || !services || (!nativeCandidate && !state.world)) return;
    try {
      if (state.world) {
        if (action.kind !== 'quest' && action.kind !== 'travel' && action.kind !== 'survey' &&
            action.kind !== 'turn_in' && action.kind !== 'clear_quay') return;
        if (stagedWorldSave.current || !worldSaveSource.current || state.hasUnsavedChanges) return;
        const epoch = worldUiEpoch.current;
        const publicationId = `world.save.${crypto.randomUUID()}`;
        let ownerAction: WorldProgressRequest['action'];
        if (action.kind === 'clear_quay') {
          const retained = committedWorkRead.current;
          if (!retained || retained.epoch !== epoch || activeOwner.current !== services.owner ||
              retained.source.binding.slotId !== state.activeSlotId ||
              retained.source.head.artifactId !== worldSaveSource.current.artifactId ||
              retained.source.head.publicationId !== worldSaveSource.current.sourcePublicationId)
            throw new Error('Reopen this Character before requesting harbor work.');
          const availability = resolveNativeClearQuay(retained.snapshot, retained.source);
          if (availability.status === 'unavailable' || availability.status === 'paid' ||
              (action.verb === 'accept' ? availability.status !== 'offered' : availability.status !== 'accepted'))
            throw new Error('This harbor assignment is no longer available for that action.');
          ownerAction = { kind: 'clear_quay', command: { kind: action.verb,
            occurrenceId: availability.occurrenceId, termsVersion: CLEAR_QUAY_TERMS_VERSION, publicationId } };
        } else ownerAction = action;
        const request: WorldProgressRequest = { ...worldSaveSource.current, action: ownerAction, publicationId };
        const staged = await services.owner.previewWorldProgress({ adapter: services.accounts, session: state.launcherSession },
          worldFounderScope(state.world), request);
        if (epoch !== worldUiEpoch.current || activeOwner.current !== services.owner) return;
        stagedWorldSave.current = request;
        worldSaveOutcome.current = null;
        dispatch({ type: 'UPDATE_IN_GAME_SNAPSHOT', launcherSession: state.launcherSession,
          accountProfile: state.accountProfile, slots: state.slots, snapshot: staged.snapshot as unknown as SaveSnapshot,
          campaignSessionControl: staged.control as unknown as CampaignSessionControl });
        dispatch({ type: 'SET_NOTICE', notice: null });
        return;
      }
      if (action.kind === 'clear_quay') return;
      const session = readNativeEpochAppSession({ snapshot: state.snapshot,
        campaignSessionControl: state.campaignSessionControl, sourceSlotId: sourceSlot.current,
        accountRevision: observedAccountRevision.current,
        observedSourceAddress: sourceSlot.current
          ? observedAddresses.current[sourceSlot.current] : undefined });
      if (!session) throw new Error('Native selected session is unavailable.');
      let result;
      switch (action.kind) {
        case 'quest': result = applyNativeSelectedQuest(session,
          createNativeSelectedQuestCommand(session, action.id)); break;
        case 'travel': result = applyNativeSelectedTravel(session,
          createNativeSelectedTravelCommand(session, action.id)); break;
        case 'survey': result = await advanceNativeSelectedSurvey(services.owner,
          session, `survey_request.${crypto.randomUUID()}`); break;
        case 'turn_in': result = await advanceNativeSelectedSoundingsTurnIn(services.owner,
          session, `soundings_turn_in_request.${crypto.randomUUID()}`); break;
        case 'explore': result = advanceNativeSelectedExploration(session); break;
        case 'admit': {
          const command = createNativeSelectedEncounterAdmission(session);
          if (!command) throw new Error('No authored encounter is available.');
          result = admitNativeSelectedEncounter(session, command);
          break;
        }
        case 'combat': {
          const command = createNativeSelectedCombatStep(session, action.actionType,
            action.targetId, crypto.randomUUID());
          if (!command) throw new Error('The combat action is not available.');
          result = applyNativeSelectedCombatStep(session, command);
          break;
        }
      }
      if (result.status !== 'accepted') {
        failed('Native Action Unavailable', result.reason ?? result.status);
        return;
      }
      dispatch({ type: 'UPDATE_IN_GAME_SNAPSHOT', launcherSession: state.launcherSession,
        accountProfile: state.accountProfile, slots: state.slots,
        snapshot: result.session.snapshot as unknown as SaveSnapshot,
        campaignSessionControl: result.session.control as unknown as CampaignSessionControl });
    } catch (error) {
      failed('Native Action Unavailable', error instanceof Error ? error.message : String(error));
    }
  }, undefined);

  const retire = () => {
    if (state.screen !== 'IN_GAME' || !services || state.world) return;
    if (state.snapshot.snapshotVersion === 'lineage.save_snapshot.v3' && !nativeCandidate) {
      failed('Retirement Unavailable', 'Native v3 retirement is held until the selected lifecycle route is activated.');
      return;
    }
    if (!window.confirm(`Retire ${state.snapshot.playerState.coreData.playerName}? This closes the campaign, records its final history and empties its save slots after settlement.`)) return;
    void guarded(async () => {
      if (state.screen !== 'IN_GAME' || !services) return;
      if (state.snapshot.snapshotVersion === 'lineage.save_snapshot.v3') {
        const session = readNativeEpochAppSession({ snapshot: state.snapshot,
          campaignSessionControl: state.campaignSessionControl, sourceSlotId: sourceSlot.current,
          accountRevision: observedAccountRevision.current,
          observedSourceAddress: sourceSlot.current
            ? observedAddresses.current[sourceSlot.current] : undefined });
        if (!nativeCandidate || !session)
          throw new Error('Native retirement requires the current selected campaign source.');
        const result = await retireNativeSelectedSession(services.owner, session);
        if (result.status === 'blocked') throw new Error(result.message);
        sourceSlot.current = null; observedAccountRevision.current = null;
        observedAddresses.current = {};
        await showMenu(state.launcherSession, state.accountProfile.accountId,
          { tone: 'success', title: 'Character Retired',
            detail: `${state.snapshot.playerState.coreData.playerName}'s retirement was recorded and verified. The closed campaign remains in history.` });
        return;
      }
      const sourceSlotId = sourceSlot.current;
      const expectedAccountRevision = observedAccountRevision.current;
      const expectedSourceAddress = sourceSlotId ? observedAddresses.current[sourceSlotId] : undefined;
      if (!sourceSlotId || expectedAccountRevision === null || !expectedSourceAddress)
        throw new Error('Retirement source address or account revision was not captured.');
      const result = await services.terminal.retire({ accountId: state.accountProfile.accountId,
        sourceSlotId, expectedAccountRevision, expectedSourceAddress,
        snapshot: state.snapshot, control: state.campaignSessionControl });
      if (result.status === 'blocked') throw new Error(result.message);
      sourceSlot.current = null; observedAccountRevision.current = null;
      observedAddresses.current = {};
      await showMenu(state.launcherSession, state.accountProfile.accountId,
        { tone: 'success', title: 'Character Retired',
          detail: `${state.snapshot.playerState.coreData.playerName}'s retirement was recorded and verified. The closed campaign remains in history.` });
    }, undefined);
  };

  const refreshMenu = (message: GameShellNotice | null = null, section?: LauncherSectionId) =>
    guarded(async () => { if (state.screen === 'ACCOUNT_ACCESS') return;
      await showMenu(state.launcherSession, state.accountProfile.accountId, message, section); }, undefined);

  const deleteSlot = (slotId: SaveSlotId) => {
    if ((state.screen !== 'MAIN_MENU' && state.screen !== 'LOAD_GAME') || !services) return;
    const source = menuDeletionSources.current[slotId];
    const expectedAccountRevision = menuAccountRevision.current;
    if (!source || expectedAccountRevision === null) {
      failed('Could Not Delete Save', 'The verified slot address was not captured. Refresh the account menu.');
      return;
    }
    void guarded(async () => {
      if (!services || (state.screen !== 'MAIN_MENU' && state.screen !== 'LOAD_GAME')) return;
      try {
        await services.owner.deleteSlotAddress({ accountId: state.accountProfile.accountId,
          slotId, expectedAccountRevision, expectedSlotGenerationId: source.slotGenerationId,
          expectedAddress: source.address, deletedAt: new Date().toISOString() });
        await showMenu(state.launcherSession, state.accountProfile.accountId,
          found => ({ tone: 'success', title: 'Save Address Removed',
            detail: found.slots.find(slot => slot.slotId === slotId)?.status === 'empty'
              ? `${getSaveSlotLabel(slotId)} is empty. Campaign history remains retained.`
              : `The earlier ${getSaveSlotLabel(slotId)} address was removed. The slot is currently occupied; campaign history remains retained.` }));
      } catch (error) {
        await showMenu(state.launcherSession, state.accountProfile.accountId,
          blockedNotice(error instanceof Error ? error.message : String(error)));
      }
    }, undefined);
  };

  const loadLatest = () => { if (state.screen === 'ACCOUNT_ACCESS') return;
    const slotId = getPreferredLoadSlotId(state.slots);
    if (slotId) void load(state.launcherSession, state.accountProfile.accountId, slotId);
    else void refreshMenu(blockedNotice('No ready campaign slot is available. Open an empty slot to create one.')); };

  const logout = () => void guarded(async () => {
    if (worldOwnerEnabled && services && state.screen !== 'ACCOUNT_ACCESS')
      services.accounts.revokeWorldSession(state.launcherSession.accountId);
    window.localStorage.removeItem(CLEAN_EPOCH_SESSION_STORAGE_KEY);
    if (window.localStorage.getItem(CLEAN_EPOCH_SESSION_STORAGE_KEY) !== null)
      throw new Error('Epoch session hint could not be cleared.');
    sourceSlot.current = null; observedAccountRevision.current = null;
    menuAccountRevision.current = null; observedAddresses.current = {};
    dispatch({ type: 'LEAVE_SELECTED_WORLD' });
    await initialize();
  }, undefined, !worldOwnerEnabled);

  const readWorldAccount = async (next: Services, session: LauncherRuntimeSession, accountId: string, requireCredential = false) => {
    const account = await (requireCredential ? next.accounts.validateWorldSession(session, next.owner)
      : next.accounts.validateSession(session));
    if (session.stayLoggedIn) {
      const retained = await next.accounts.selectSession();
      if (retained.status !== 'ready' || retained.value.mode !== 'signed_in' ||
          retained.value.session.accountId !== session.accountId || retained.value.session.issuedAt !== session.issuedAt)
        throw new Error('The retained session changed. Return to account access before continuing.');
    }
    if (session.accountId !== accountId || account.accountId !== accountId)
      throw new Error('The selected account changed. Sign in again.');
    return account;
  };

  const invalidateWorldSelection = (message: string) => {
    ++worldUiEpoch.current;
    clearWorldWorkSource();
    setWorldCredentialVerified(false);
    setWorldInventory({ status: 'blocked', message });
    setSelectedFounderId(null);
    setWorldRoster({ status: 'stale', message });
    dispatch({ type: 'RETURN_TO_WORLD_CHARACTER_ROSTER' });
    dispatch({ type: 'LEAVE_SELECTED_WORLD' });
  };

  const worldSession = state.screen === 'ACCOUNT_ACCESS' ? null : state.launcherSession;
  const selectedWorld = state.screen === 'SELECTED_WORLD' || state.screen === 'IN_GAME' ? state.world : null;
  useEffect(() => {
    if (!worldOwnerEnabled || !worldSession?.stayLoggedIn) return;
    const invalidateWorldView = (event: StorageEvent) => {
      if (event.storageArea !== window.localStorage ||
          (event.key !== null && event.key !== CLEAN_EPOCH_SESSION_STORAGE_KEY)) return;
      invalidateWorldSelection('The retained session changed. Reload or sign out to return to account access.');
    };
    window.addEventListener('storage', invalidateWorldView);
    return () => window.removeEventListener('storage', invalidateWorldView);
  }, [worldOwnerEnabled, worldSession]);

  useEffect(() => {
    if (!worldOwnerEnabled || !services || !worldSession || !selectedWorld) return;
    const epoch = worldUiEpoch.current;
    let active = true;
    let checking = false;
    const check = async () => {
      if (checking || !active || document.visibilityState === 'hidden') return;
      checking = true;
      try {
        const account = await readWorldAccount(services, worldSession, selectedWorld.accountId, true);
        if (accountLifecycleGeneration(account) !== selectedWorld.generation)
          throw new Error('The account generation changed.');
      } catch {
        if (active && epoch === worldUiEpoch.current)
          invalidateWorldSelection('The account session changed. Sign out and sign in again to open a World.');
      } finally { checking = false; }
    };
    const refresh = () => void check();
    const timer = window.setInterval(refresh, 3000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [services, worldOwnerEnabled, worldSession, selectedWorld]);

  const verifyWorldSelection = async (next: Services, session: LauncherRuntimeSession, accountId: string,
    worldInstanceId: string, epoch: number) => {
    const account = await readWorldAccount(next, session, accountId, true);
    const scope = { accountId, generation: accountLifecycleGeneration(account) };
    const reopened = await next.owner.reopenChronicleWorld({ adapter: next.accounts, session });
    const verified = selectVerifiedWorld(reopened, scope, worldInstanceId);
    const checked = await readWorldAccount(next, session, accountId, true);
    if (epoch !== worldUiEpoch.current || activeOwner.current !== next.owner) return null;
    if (accountLifecycleGeneration(checked) !== scope.generation) throw new Error('The account generation changed.');
    return verified;
  };

  const readSelectedRoster = async (next: Services, session: LauncherRuntimeSession, world: SelectedWorld,
    epoch: number) => {
    try {
      const read = await next.owner.readWorldFounder({ adapter: next.accounts, session }, worldFounderScope(world));
      if (epoch !== worldUiEpoch.current || activeOwner.current !== next.owner) return null;
      const roster = projectWorldFounder(read, world);
      setWorldRoster(roster);
      setSelectedFounderId(previous => roster.status === 'ready' && previous === roster.characterId ? previous : null);
      return read;
    } catch (error) {
      if (epoch === worldUiEpoch.current && activeOwner.current === next.owner) {
        setWorldRoster({ status: error instanceof CampaignStoreError && error.code === 'stale_head' ? 'stale'
          : error instanceof CampaignStoreError && error.code === 'unavailable' ? 'incompatible' : 'blocked',
          message: error instanceof Error ? error.message : 'The owner could not verify this roster.' });
        setSelectedFounderId(null);
      }
      return null;
    }
  };

  const openWorld = (worldInstanceId: string) => void guarded(async () => {
    if (!worldOwnerEnabled || !worldCredentialVerified || !services || state.screen !== 'WORLD_LIBRARY_GATE' ||
        worldInventory.status !== 'ready' || worldInventory.world.worldInstanceId !== worldInstanceId) return;
    const epoch = ++worldUiEpoch.current;
    try {
      const world = await verifyWorldSelection(services, state.launcherSession, state.accountProfile.accountId,
        worldInstanceId, epoch);
      if (world) {
        setWorldRoster({ status: 'loading' });
        setSelectedFounderId(null);
        dispatch({ type: 'SELECT_WORLD', world });
        await readSelectedRoster(services, state.launcherSession, world, epoch);
      }
    } catch {
      if (epoch === worldUiEpoch.current)
        invalidateWorldSelection('The requested World could not be verified. Return to Welcome and try again.');
    }
  }, undefined, false);

  const changeWorldCreator = (open: boolean) => void guarded(async () => {
    if (!worldOwnerEnabled || !services || state.screen !== 'SELECTED_WORLD' ||
        open === state.creatorOpen) return;
    const epoch = worldUiEpoch.current;
    try {
      const read = await readSelectedRoster(services, state.launcherSession, state.world, epoch);
      if (epoch !== worldUiEpoch.current) return;
      if (!open || read?.status === 'empty')
        dispatch({ type: open ? 'OPEN_WORLD_CHARACTER_CREATOR' : 'CLOSE_WORLD_CHARACTER_CREATOR' });
    } catch {
      if (epoch === worldUiEpoch.current)
        invalidateWorldSelection('The selected World could not be verified. Return to Welcome and try again.');
    }
  }, undefined, false);

  const refreshFounderRoster = () => void guarded(async () => {
    if (!worldOwnerEnabled || !services || state.screen !== 'SELECTED_WORLD') return;
    await readSelectedRoster(services, state.launcherSession, state.world, worldUiEpoch.current);
  }, undefined, false);

  const finalizeFounder = (draft: CharacterCreationDraft) => void guarded(async () => {
    if (!worldOwnerEnabled || !services || state.screen !== 'SELECTED_WORLD' || !state.creatorOpen) return;
    const epoch = worldUiEpoch.current;
    const { world, launcherSession: session } = state;
    const authorization = { adapter: services.accounts, session };
    let failure: string | undefined;
    try {
      const account = await readWorldAccount(services, session, world.accountId, true);
      const slots = await services.owner.listSlots(account.accountId);
      const slot = slots.find(candidate => candidate.status === 'empty' && isManualSaveSlotId(candidate.slotId));
      if (!slot || !isManualSaveSlotId(slot.slotId)) throw new Error('A free manual Save slot is required for the founder.');
      const form = { ...draft, saveSlotId: slot.slotId };
      const validation = validateCharacterCreationForm(form, { accountProfile: account.profile });
      if (!validation.isValid) throw new Error(Object.values(validation.errors).filter(Boolean).join(' '));
      if (epoch !== worldUiEpoch.current || activeOwner.current !== services.owner) return;
      const request: WorldFounderRequest = { ...worldFounderScope(world), form, opening: WORLD_FOUNDER_OPENING,
        entryIntentId: `world.founder.${crypto.randomUUID()}` };
      await services.owner.prepareWorldFounder(authorization, request);
      await services.owner.commitWorldFounder(authorization, request);
    } catch (error) {
      failure = error instanceof Error ? error.message : String(error);
    }
    const read = await readSelectedRoster(services, session, world, epoch);
    if (epoch !== worldUiEpoch.current) return;
    if (read && read.status !== 'empty') dispatch({ type: 'CLOSE_WORLD_CHARACTER_CREATOR' });
    if (read?.status === 'ready') {
      setSelectedFounderId(read.receipt.characterId);
      dispatch({ type: 'SET_NOTICE', notice: null });
    }
    else if (failure) failed('Founder Creation Needs Attention', failure);
  }, undefined, false);

  const changePendingFounder = (attemptId: string, discard = false) => void guarded(async () => {
    if (!worldOwnerEnabled || !services || state.screen !== 'SELECTED_WORLD' ||
        worldRoster.status !== 'pending' || worldRoster.attemptId !== attemptId) return;
    if (discard && !window.confirm('Discard this uncommitted founder draft?')) return;
    const epoch = worldUiEpoch.current;
    const { world, launcherSession: session } = state;
    const authorization = { adapter: services.accounts, session };
    let failure: string | undefined;
    try {
      if (discard) await services.owner.discardWorldFounder(authorization, worldFounderScope(world), attemptId);
      else await services.owner.recoverWorldFounder(authorization, worldFounderScope(world), attemptId);
    } catch (error) {
      failure = error instanceof Error ? error.message : String(error);
    }
    const read = await readSelectedRoster(services, session, world, epoch);
    if (epoch !== worldUiEpoch.current) return;
    if (read?.status === 'ready') {
      setSelectedFounderId(read.receipt.characterId);
      dispatch({ type: 'SET_NOTICE', notice: null });
    } else if (discard && read?.status === 'empty') dispatch({ type: 'SET_NOTICE', notice: null });
    else if (failure) failed('Founder Draft Could Not Be Completed', failure);
  }, undefined, false);

  const continueWorldFounder = (characterId: string) => void guarded(async () => {
    if (!worldOwnerEnabled || !services || state.screen !== 'SELECTED_WORLD' || state.creatorOpen ||
        selectedFounderId !== characterId) return;
    const epoch = worldUiEpoch.current;
    const { world, launcherSession: session } = state;
    try {
      const read = await readSelectedRoster(services, session, world, epoch);
      if (read?.status !== 'ready' || read.receipt.characterId !== characterId) return;
      const account = await readWorldAccount(services, session, world.accountId, true);
      if (epoch !== worldUiEpoch.current || activeOwner.current !== services.owner) return;
      if (account.revision !== read.accountRevision) throw new Error('The account changed while opening the founder. Retry Continue.');
      const slotId = read.receipt.slotId;
      const source = { artifactId: read.receipt.artifactId, publicationId: read.receipt.publicationId };
      if (!readNativeEpochAppSession({ snapshot: read.loaded.snapshot,
        campaignSessionControl: read.loaded.sessionControl, sourceSlotId: slotId,
        accountRevision: account.revision, observedSourceAddress: source }))
        throw new Error('The founder snapshot did not pass native entry admission.');
      sourceSlot.current = slotId;
      observedAccountRevision.current = account.revision;
      observedAddresses.current = { [slotId]: source };
      rememberWorldSaveSource(read);
      dispatch({ type: 'ENTER_GAME', world, launcherSession: session, accountProfile: account.profile,
        slots: state.slots, slotId, snapshot: read.loaded.snapshot,
        campaignSessionControl: read.loaded.sessionControl, notice: null });
    } catch (error) {
      if (epoch === worldUiEpoch.current)
        failed('Founder Could Not Be Opened', error instanceof Error ? error.message : String(error));
    }
  }, undefined, false);

  const rememberWorldSaveSource = (read: Extract<Awaited<ReturnType<CleanEpochAccountStore['readWorldFounder']>>,
    { status: 'ready' }>) => {
    if (!isNativeTargetCampaignSnapshot(read.loaded.snapshot))
      throw new Error('The verified founder is not a native campaign.');
    const { receipt } = read;
    worldSaveSource.current = { worldRevision: read.worldRevision, accountRevision: read.accountRevision,
      characterId: receipt.characterId, artifactId: receipt.artifactId,
      sourcePublicationId: receipt.publicationId };
    committedWorkRead.current = {
      epoch: worldUiEpoch.current, snapshot: read.loaded.snapshot,
      source: {
        binding: { accountId: receipt.accountId, accountGeneration: receipt.accountLifecycleGeneration,
          worldInstanceId: receipt.worldInstanceId, characterId: receipt.characterId,
          campaignId: receipt.campaignId, continuityId: receipt.continuityId,
          slotId: receipt.slotId, slotGenerationId: receipt.slotGenerationId },
        head: { artifactId: receipt.artifactId, publicationId: receipt.publicationId,
          worldRevision: read.worldRevision, campaignRevision: receipt.campaignRevision,
          accountRevision: read.accountRevision },
        opening: receipt.opening, posture: 'ready'
      }
    };
    stagedWorldSave.current = null;
    worldSaveOutcome.current = null;
  };

  const continueToWorlds = () => void guarded(async () => {
    if (!welcomeEnabled || !services || (state.screen !== 'WELCOME_AUTHENTICATED' &&
        !(worldOwnerEnabled && (state.screen === 'WORLD_LIBRARY_GATE' || state.screen === 'SELECTED_WORLD')))) return;
    if (worldOwnerEnabled) {
      const epoch = ++worldUiEpoch.current;
      const { launcherSession, accountProfile } = state;
      setWorldInventory({ status: 'loading' });
      setWorldCredentialVerified(false);
      dispatch({ type: state.screen === 'SELECTED_WORLD' ? 'LEAVE_SELECTED_WORLD' : 'OPEN_WORLD_LIBRARY_GATE' });
      try {
        const account = await readWorldAccount(services, launcherSession, accountProfile.accountId);
        const scope = { accountId: account.accountId, generation: accountLifecycleGeneration(account) };
        const listed = await services.owner.listChronicleWorlds(scope.accountId);
        const [retained] = listed;
        if (listed.length > 1) throw new Error('World inventory exceeds pilot capacity.');
        const card = retained ? projectWorldCard(retained, scope) : null;
        let credentialVerified = false;
        try {
          await readWorldAccount(services, launcherSession, scope.accountId, true);
          credentialVerified = true;
        } catch (error) {
          if (!(error instanceof CampaignStoreError) || error.code !== 'invalid_record') throw error;
        }
        const checked = await readWorldAccount(services, launcherSession, scope.accountId);
        if (accountLifecycleGeneration(checked) !== scope.generation || epoch !== worldUiEpoch.current) return;
        const pending = worldIntent.current;
        if (pending && (card || pending.scope.accountId !== scope.accountId ||
            pending.scope.generation !== scope.generation || pending.request.expectedAccountRevision !== checked.revision))
          worldIntent.current = null;
        setWorldInventory(card ? { status: 'ready', world: card } : { status: 'empty' });
        setWorldCredentialVerified(credentialVerified);
      } catch {
        if (epoch === worldUiEpoch.current)
          setWorldInventory({ status: 'blocked',
            message: 'The account or World inventory could not be verified. Return to Welcome and try again.' });
      }
      return;
    }
    const account = await services.accounts.validateSession(state.launcherSession);
    if (account.accountId !== state.accountProfile.accountId)
      throw new Error('The selected account changed. Sign in again.');
    const found = await inventory(services, account.accountId);
    if (found.account.profile.displayName !== state.accountProfile.displayName)
      throw new Error('The account profile changed. Refresh before continuing.');
    dispatch({ type: 'OPEN_WORLD_LIBRARY_GATE' });
  }, undefined, false);

  const returnFromWorlds = () => {
    ++worldUiEpoch.current;
    dispatch({ type: 'RETURN_TO_AUTHENTICATED_WELCOME' });
  };

  const createWorld = (intent: WorldCreationIntent) => guarded<WorldCreationResult>(async () => {
    const unavailable = { status: 'blocked', message: 'World creation is unavailable for this session.' } as const;
    if (!worldOwnerEnabled || !worldCredentialVerified || worldInventory.status !== 'empty' ||
        state.screen !== 'WORLD_LIBRARY_GATE' || !services) return unavailable;
    const epoch = worldUiEpoch.current;
    const { launcherSession: session, accountProfile } = state;
    const authorization = { adapter: services.accounts, session };
    const accountId = accountProfile.accountId;
    let scope: WorldAccountScope;
    let request: WorldPilotCreateInput;
    try {
      const account = await readWorldAccount(services, session, accountId, true);
      if (epoch !== worldUiEpoch.current) return unavailable;
      scope = { accountId, generation: accountLifecycleGeneration(account) };
      const pending = worldIntent.current;
      if (pending && (pending.scope.accountId !== accountId || pending.scope.generation !== scope.generation ||
          pending.request.creationIntentId !== intent.creationIntentId ||
          pending.request.proposedWorldInstanceId !== intent.proposedWorldInstanceId ||
          pending.request.displayName !== intent.displayName)) return unavailable;
      request = pending?.request ?? { ...intent, expectedAccountRevision: account.revision };
      worldIntent.current = { scope, request };
    } catch {
      if (epoch === worldUiEpoch.current) {
        setWorldCredentialVerified(false);
        setWorldInventory({ status: 'blocked', message: 'This session changed. Return to Welcome to verify the account.' });
      }
      return unavailable;
    }
    let committed: Awaited<ReturnType<CleanEpochAccountStore['createChronicleWorld']>> | null = null;
    try {
      committed = await services.owner.createChronicleWorld(request, authorization);
    } catch {
      // The transaction might already be durable. Reconcile this intent before reporting the outcome.
    }
    try {
      if (epoch !== worldUiEpoch.current) return unavailable;
      await readWorldAccount(services, session, accountId, true);
      const reopened = await services.owner.reopenChronicleWorld(authorization);
      const listed = await services.owner.listChronicleWorlds(accountId);
      const checked = await readWorldAccount(services, session, accountId, true);
      if (epoch !== worldUiEpoch.current || accountLifecycleGeneration(checked) !== scope.generation) return unavailable;
      const [retained] = listed;
      if (!committed && !reopened && listed.length === 0)
        return { status: 'blocked', message: 'No World was verified. Retry this same request or return to the library.' };
      if (!retained || listed.length !== 1) throw new Error('World inventory did not match the creation request.');
      const card = confirmWorldCreation(committed, reopened, retained, scope, request);
      worldIntent.current = null;
      setWorldInventory({ status: 'ready', world: card });
      setWorldCredentialVerified(true);
      return { status: 'verified', worldInstanceId: card.worldInstanceId };
    } catch {
      return { status: 'readback-failed',
        message: 'World creation could not be verified. Retry this same request or reopen the library.' };
    }
  }, { status: 'blocked', message: 'Another operation is pending. Retry this same request.' }, false);

  const openExistingLauncher = () => {
    if (!worldPresentation || state.screen !== 'WELCOME_AUTHENTICATED') return;
    const { launcherSession, accountProfile } = state;
    void guarded(async () => {
      if (!services) throw new Error('Epoch owner is unavailable.');
      const account = worldOwnerEnabled ? await readWorldAccount(services, launcherSession, accountProfile.accountId)
        : await services.accounts.validateSession(launcherSession);
      if (account.accountId !== accountProfile.accountId || account.accountId !== launcherSession.accountId)
        throw new Error('The selected account changed. Sign in again.');
      await showMenu(launcherSession, account.accountId, null, 'characters');
    }, undefined, false);
  };

  const applyLegacy = (action: EpochLegacyAction) => void guarded(async () => {
    if (state.screen !== 'MAIN_MENU' || !services) return;
    const expectedRevision = menuAccountRevision.current;
    if (expectedRevision === null) throw new Error('Menu account revision was not captured.');
    const result = await services.legacy.apply({ accountId: state.accountProfile.accountId,
      expectedRevision, expectedProfile: state.accountProfile, action });
    if (result.status === 'rejected') { failed('Legacy Action Unavailable', result.message); return; }
    if (result.status === 'blocked') throw new Error(result.message);
    await showMenu(state.launcherSession, state.accountProfile.accountId,
      { tone: 'success', title: result.title, detail: result.detail }, 'legacy');
  }, undefined);

  if (boot !== 'ready' || !services) return <div data-theme={themeMode} className="min-h-screen p-8 text-[color:var(--color-text-strong)]">
    <h1 className="text-2xl font-semibold">Lineage: Reforged</h1>
    {boot === 'blocked' ? <><p role="alert" className="mt-5 max-w-2xl">Campaign data is unavailable: {blockDetail}</p>
      <button type="button" className="launcher-control mt-5 px-4 py-2" onClick={() => void initialize()}>Retry campaign data</button></>
      : <p className="mt-5">Opening the campaign store…</p>}
  </div>;

  const current = state;
  // Presentation only. The authenticated owner revalidates each concrete command.
  const retainedWork = committedWorkRead.current;
  const worldRead = current.screen === 'IN_GAME' && current.world && retainedWork &&
    retainedWork.epoch === worldUiEpoch.current &&
    retainedWork.source.binding.worldInstanceId === current.world.worldInstanceId &&
    retainedWork.source.binding.slotId === current.activeSlotId &&
    retainedWork.source.head.artifactId === worldSaveSource.current?.artifactId &&
    retainedWork.source.head.publicationId === worldSaveSource.current?.sourcePublicationId
    ? retainedWork : null;
  const pendingAction = stagedWorldSave.current?.action;
  let clearQuayView: ClearQuayView | undefined;
  if (worldRead && current.screen === 'IN_GAME') {
    const availability = resolveNativeClearQuay(worldRead.snapshot, worldRead.source);
    const work = worldRead.snapshot.nativeClearQuay;
    const soundingsActive = worldRead.snapshot.playerState.activeQuestIds.includes(SOUNDINGS_QUEST) ||
      worldRead.snapshot.sessionState.questJournal.some(entry =>
        entry.id === SOUNDINGS_QUEST && entry.category === 'active');
    clearQuayView = {
      status: availability.status,
      ...(availability.status === 'unavailable' ? { reason: availability.code } : {}),
      ...(work ? { phase: work.phase } : {}),
      ...(work?.phase === 'paid' ? { payment: {
        copper: work.result.walletAfter.copper - work.result.walletBefore.copper,
        hours: work.result.tickAfter - work.result.tickBefore
      } } : {}),
      soundingsActive,
      committedWallet: worldRead.snapshot.playerState.currency,
    };
  }
  const selectSplashUiVersion = (version: SplashUiVersion) => {
    if (!splashUiVersionAvailable || state.screen !== 'ACCOUNT_ACCESS' || actionPending.current) return;
    const currentUrl = new URL(window.location.href);
    const target = splashUiVersionUrl(currentUrl, version);
    if (newUiDevelopmentDefault) {
      if (version === 'classic') target.searchParams.set('classicUi', '1');
      else target.searchParams.delete('classicUi');
    }
    if (target.href !== currentUrl.href) window.location.replace(target.href);
  };
  const dismissNotice = () => dispatch({ type: 'SET_NOTICE', notice: null });
  const common = { notice: current.screen === 'IN_GAME' ? current.notice : null, onDismissNotice: dismissNotice };
  let content;
  if (current.screen === 'ACCOUNT_ACCESS') content = <LocalAccountAccessScreen {...common}
    welcomeBranding={welcomeEnabled}
    {...(splashUiVersionAvailable ? { splashUiVersion: {
      active: worldPresentation ? 'preview' : welcomeEnabled ? null : 'classic',
      busy, onSelect: selectSplashUiVersion
    } } : {})}
    presentationPreview={accountPresentation} clockLabel={clockLabel} clockTitle={clockNow.toString()}
    allowAccountDeletion
    mode={current.accessMode} accounts={current.accounts} onSignIn={signIn} onCreateAccount={createAccount}
    onImportArchive={file => guarded(async () => {
      if (!services || state.screen !== 'ACCOUNT_ACCESS')
        return { ok: false, message: 'Epoch restore is available at account access.' };
      if (file.size > CLEAN_EPOCH_ARCHIVE_MAX_BYTES)
        return { ok: false, message: 'Epoch backup exceeds the supported size.' };
      let committed = false;
      try {
        await services.owner.restoreArchive(await file.text());
        committed = true;
        try { window.localStorage.removeItem(CLEAN_EPOCH_SESSION_STORAGE_KEY); } catch { /* hint only */ }
        await initialize();
        notice({ tone: 'success', title: 'Epoch Backup Restored',
          detail: 'The complete epoch graph was read back. Sign in with the restored account password.' });
        return { ok: true, message: 'Epoch backup restored.' };
      } catch (error) {
        if (committed)
          return { ok: false, message: 'Restore was verified, but the account list could not refresh. Reload before signing in.' };
        if (error instanceof CampaignStoreError && error.code === 'readback_failed')
          return { ok: false, message: 'Restore committed, but verification was interrupted. Reload and inspect the account list before attempting another import.' };
        return { ok: false, message: 'Restore failed. Check the file and use a fresh empty epoch. No import success was confirmed.' };
      }
    }, { ok: false, message: 'Epoch restore is already pending or unavailable.' }, false)}
    onDeletionIntentChanged={() => { submittedAccountDeletion.current = null; }}
    onDeleteAccount={options => guarded(async (): Promise<LauncherAccountDeletionResult> => {
      if (!services) throw new Error('Epoch owner is unavailable.');
      if (!Number.isSafeInteger(options.observedRevision) ||
          !Number.isSafeInteger(options.observedGeneration))
        return { ok: false, message: 'Picker account source is unavailable.' };
      const result = await services.accounts.deleteAccount({ ...options,
        expectedRevision: options.observedRevision!, expectedGeneration: options.observedGeneration!,
        requestId: deletionRequestId('picker', options.intentId, options.accountId, options.observedRevision!,
          options.observedGeneration!, options.password) });
      if (result.status === 'blocked') return { ok: false, message: result.message };
      await initialize();
      submittedAccountDeletion.current = null;
      return { ok: true, accountId: result.value.accountId, displayName: result.value.displayName };
    }, { ok: false, message: 'Account operation is already pending or blocked.' })}
    themeMode={themeMode} onToggleThemeMode={() => setThemePreference(themeMode === 'dark' ? 'light' : 'dark')} />;
  else if (current.screen === 'WELCOME_AUTHENTICATED' || current.screen === 'WORLD_LIBRARY_GATE')
    content = worldPresentation ? <WelcomeWorldPresentation
      key={`${current.accountProfile.accountId}:${current.screen}`}
      profile={current.accountProfile} worlds={current.screen === 'WORLD_LIBRARY_GATE'}
      busy={busy} clockLabel={clockLabel} clockTitle={clockNow.toString()}
      themeMode={themeMode} onToggleThemeMode={() => setThemePreference(themeMode === 'dark' ? 'light' : 'dark')}
      onContinue={continueToWorlds} onBack={returnFromWorlds}
      onOpenExistingLauncher={openExistingLauncher} onLogout={logout}
      {...(worldOwnerEnabled ? { inventory: worldInventory } : {})}
      {...(worldOwnerEnabled && worldCredentialVerified ? { onCreateWorld: createWorld, onOpenWorld: openWorld } : {})}
      {...(worldOwnerEnabled && worldIntent.current ? { pendingIntent: worldIntent.current.request } : {})}
      {...(worldOwnerEnabled && !worldCredentialVerified ? { onSignInAgain: logout } : {})}
      {...(worldOwnerEnabled ? { onReopenLibrary: continueToWorlds } : {})}
    /> : <WelcomeScreen profile={current.accountProfile} worlds={current.screen === 'WORLD_LIBRARY_GATE'}
      busy={busy} onContinue={continueToWorlds}
      onBack={() => dispatch({ type: 'RETURN_TO_AUTHENTICATED_WELCOME' })} onLogout={logout} />;
  else if (current.screen === 'SELECTED_WORLD') {
    const toggleTheme = () => setThemePreference(themeMode === 'dark' ? 'light' : 'dark');
    content = current.creatorOpen ? <SelectedWorldCreator
      key={current.world.worldInstanceId} world={current.world} busy={busy} notice={current.notice}
      onBack={() => changeWorldCreator(false)} onSignOut={logout}
      onFinalize={finalizeFounder}
      themeMode={themeMode} onToggleTheme={toggleTheme} />
      : <WorldCharactersScreen world={current.world} busy={busy} themeMode={themeMode}
          onToggleTheme={toggleTheme} onBack={continueToWorlds} onSignOut={logout}
          roster={worldRoster} selectedCharacterId={selectedFounderId} onSelectCharacter={setSelectedFounderId}
          onContinue={continueWorldFounder} onRefresh={refreshFounderRoster}
          onRecover={changePendingFounder} onDiscard={attemptId => changePendingFounder(attemptId, true)}
          onCreateCharacter={() => changeWorldCreator(true)} />;
  } else if (current.screen === 'MAIN_MENU') content = <MainMenuScreen {...common}
    accountProfile={current.accountProfile} slots={current.slots} activeSection={launcherSection}
    allowDeleteSlot addressOnlyDeletion
    onActiveSectionChange={setLauncherSection} onActivateSlot={slotId => void activateSlot(slotId)}
    onDeleteSlot={deleteSlot} onContinue={loadLatest}
    onOpenLoadGame={() => dispatch({ type: 'OPEN_LOAD_GAME', launcherSession: current.launcherSession,
      accountProfile: current.accountProfile, slots: current.slots,
      selectedSlotId: getPreferredLoadSlotId(current.slots), notice: null })}
    onOpenSettings={() => dispatch({ type: 'OPEN_SETTINGS', launcherSession: current.launcherSession,
      accountProfile: current.accountProfile, slots: current.slots, notice: null })}
    onPurchaseLegacyUnlock={unlockId => applyLegacy({ kind: 'purchase', unlockId, recordedAt: new Date().toISOString() })}
    onSelectLegacyPreparation={unlockId => applyLegacy({ kind: 'select', unlockId })}
    onSetLegacyPreparationChoice={(unlockId, choiceId) => applyLegacy({ kind: 'choice', unlockId, choiceId })}
    onRemoveLegacyPreparation={unlockId => applyLegacy({ kind: 'remove', unlockId })}
    onLogout={logout} onExit={() => window.close()}
    clockLabel={clockLabel} clockTitle={clockNow.toString()} />;
  else if (current.screen === 'CHARACTER_CREATION') {
    const preparation = resolveLegacyPreparationSelection(current.accountProfile);
    content = <CharacterCreationScreen {...common} form={current.form} accountProfile={current.accountProfile}
      appliedLegacyPreparationIds={preparation.selectedUnlockIds}
      appliedLegacyPreparationChoices={preparation.selectedChoicePayloads}
      eligibleHeirSources={resolveEligibleHeirSources(current.accountProfile)}
      slots={current.slots} pendingOverwriteSlotId={current.pendingOverwriteSlotId}
      onReturnToMainMenu={() => void refreshMenu()}
      onChange={form => dispatch({ type: 'UPDATE_CHARACTER_CREATION_FORM', form })}
      onCreateGame={options => void createCampaign(false, options)}
      onConfirmOverwrite={options => void createCampaign(true, options)}
      onCancelOverwrite={() => dispatch({ type: 'SET_CHARACTER_OVERWRITE', slotId: null })}
      themeMode={themeMode} onToggleThemeMode={() => setThemePreference(themeMode === 'dark' ? 'light' : 'dark')} />;
  } else if (current.screen === 'LOAD_GAME') content = <LoadGameScreen {...common} slots={current.slots}
    epochMode allowDeleteSlot
    selectedSlotId={current.selectedSlotId} onBack={() => void refreshMenu()}
    onSelectSlot={slotId => dispatch({ type: 'SELECT_LOAD_SLOT', slotId })}
    onLoadSelected={() => { if (current.selectedSlotId) void load(current.launcherSession,
      current.accountProfile.accountId, current.selectedSlotId); }}
    onDeleteSlot={deleteSlot} />;
  else if (current.screen === 'SETTINGS') content = <SettingsScreen {...common} accountProfile={current.accountProfile}
    allowAccountLifecycle
    slots={current.slots} onOpenLauncherSection={section => void refreshMenu(null, section)}
    onDeletionIntentChanged={() => { submittedAccountDeletion.current = null; }}
    onExportArchive={password => guarded(async () => {
      if (!services || state.screen !== 'SETTINGS')
        return { ok: false, message: 'Epoch backup is unavailable.' };
      const account = await services.owner.read(state.accountProfile.accountId);
      if (!account || !password || !await verifyPassword(password, account.credential))
        return { ok: false, message: 'Current account password did not match.' };
      try {
        const archive = await services.owner.exportArchive();
        const url = URL.createObjectURL(new Blob([archive], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `lineage-epoch-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.append(link);
        link.click(); link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
        return { ok: true };
      } catch { return { ok: false, message: 'Epoch backup could not be created.' }; }
    }, { ok: false, message: 'Epoch backup is already pending or unavailable.' })}
    onResetAccount={options => guarded(async () => {
      if (!services || state.screen !== 'SETTINGS' || menuAccountRevision.current === null)
        return { ok: false, message: 'Account reset source is unavailable.' };
      const result = await services.accounts.resetAccount({ ...options,
        expectedRevision: menuAccountRevision.current,
        expectedGeneration: Number(state.launcherSession.metadata?.epochGeneration),
        stayLoggedIn: state.launcherSession.stayLoggedIn });
      if (result.status === 'blocked') return { ok: false, message: result.message };
      await showMenu(result.value.session, result.value.account.accountId,
        { tone: 'success', title: 'Account Reset', detail: 'Account data was erased and read back.' });
      return { ok: true };
    }, { ok: false, message: 'Account operation is already pending or blocked.' })}
    onDeleteAccount={options => guarded(async () => {
      if (!services || state.screen !== 'SETTINGS' || menuAccountRevision.current === null)
        return { ok: false, message: 'Account deletion source is unavailable.' };
      const generation = Number(state.launcherSession.metadata?.epochGeneration);
      const result = await services.accounts.deleteAccount({ ...options,
        expectedRevision: menuAccountRevision.current, expectedGeneration: generation,
        requestId: deletionRequestId('settings', options.intentId, options.accountId, menuAccountRevision.current,
          generation, options.password) });
      if (result.status === 'blocked') return { ok: false, message: result.message };
      await initialize();
      submittedAccountDeletion.current = null;
      return { ok: true };
    }, { ok: false, message: 'Account operation is already pending or blocked.' }, false)}
    onContinue={loadLatest} onExit={() => window.close()} onLogout={logout} themeMode={themeMode}
    themePreference={themePreference} onThemePreferenceChange={setThemePreference}
    timeZone={timeSettings.timeZone} onTimeZoneChange={timeZone => setTimeSettings(current => ({ ...current, timeZone }))}
    hourFormat={timeSettings.hourFormat} onHourFormatChange={hourFormat => setTimeSettings(current => ({ ...current, hourFormat }))} clockLabel={clockLabel}
    clockTitle={clockNow.toString()} clockNow={clockNow} />;
  else content = <InGameShell {...common} accountProfile={current.accountProfile} snapshot={current.snapshot}
    campaignSessionControl={current.campaignSessionControl} slots={current.slots}
    nativeCandidate={nativeCandidate}
    {...(current.world ? { worldEntry: current.world.displayName, worldSaveOutcome: worldSaveOutcome.current,
      ...(clearQuayView ? { clearQuayView } : {}),
      ...(worldRead ? { worldCommittedSnapshot: worldRead.snapshot } : {}),
      ...(pendingAction ? { worldPreviewAction: pendingAction.kind === 'clear_quay'
        ? pendingAction.command.kind : pendingAction.kind } : {}) } : {})}
    onNativeAction={nativeAction}
    activeSlotId={current.activeSlotId} hasUnsavedChanges={current.hasUnsavedChanges}
    onSnapshotChange={(snapshot, campaignSessionControl) => {
      if (snapshot.snapshotVersion === 'lineage.save_snapshot.v3') {
        if (!nativeCandidate) return;
        try { readNativeEpochAppSession({ snapshot, campaignSessionControl,
          sourceSlotId: sourceSlot.current, accountRevision: observedAccountRevision.current,
          observedSourceAddress: sourceSlot.current
            ? observedAddresses.current[sourceSlot.current] : undefined }); }
        catch (error) { failed('Native Session Changed', error instanceof Error ? error.message : String(error)); return; }
      }
      dispatch({ type: 'UPDATE_IN_GAME_SNAPSHOT',
        launcherSession: current.launcherSession, accountProfile: current.accountProfile,
        slots: current.slots, snapshot, campaignSessionControl });
    }}
    onSave={() => void save(current.activeSlotId)} onQuickSave={() => void save('quick-save')}
    onRetireCharacter={retire}
    onReturnToMainMenu={() => {
      if (current.world) {
        if (actionPending.current) return;
        if (current.hasUnsavedChanges && !window.confirm(worldSaveOutcome.current
          ? 'The Save outcome is not confirmed. Leave and reopen the Character to verify the retained result?'
          : 'Leave and discard the unsaved action?')) return;
        const { world, launcherSession } = current;
        const epoch = ++worldUiEpoch.current;
        clearWorldWorkSource();
        setWorldRoster({ status: 'loading' });
        dispatch({ type: 'RETURN_TO_WORLD_CHARACTER_ROSTER' });
        if (services) void guarded(async () => {
          await readSelectedRoster(services, launcherSession, world, epoch);
        }, undefined, false);
        return;
      }
      if (current.hasUnsavedChanges && !window.confirm('Discard unsaved in-memory changes and return to the menu?')) return;
      void refreshMenu();
    }} />;
  return <div data-theme={themeMode} className={`min-h-screen ${busy ? 'pointer-events-none opacity-75' : ''}`}>
    {content}
    {current.screen !== 'IN_GAME' && current.notice &&
      <NoticeToast notice={current.notice} identity={current.notice} onDismiss={dismissNotice} />}
    {busy && <div role="status" className="fixed bottom-4 left-4 rounded bg-black px-4 py-2 text-white">Working…</div>}
  </div>;
}

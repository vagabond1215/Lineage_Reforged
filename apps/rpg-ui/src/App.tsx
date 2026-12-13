import { useEffect, useReducer, useState } from 'react';
import { EpochApp } from './EpochApp';
import { primaryHostedEntry } from './game-shell/accountPresentationGate.js';
import {
  hasPendingMandatoryCampaignConsumers,
  recordCampaignPublicationConsumer,
  type VerifiedCampaignPublication
} from '../../../packages/engines/game-engine/src/account-publication.js';
import {
  completePendingNormalDefeatRecovery,
  type CampaignSessionControl
} from '../../../packages/engines/game-engine/src/campaign-session.js';
import {
  hasPendingNormalDefeat
} from '../../../packages/engines/game-engine/src/normal-defeat.js';
import {
  evaluateAchievementProgress,
  markRunDeleted,
  prepareCharacterAchievementProgress
} from '../../../packages/engines/game-engine/src/achievements.js';
import type {
  AccountProfileState
} from '../../../packages/shared/types/src/index.js';
import {
  createDefaultAccountProfileState
} from '../../../packages/engines/game-engine/src/legacy-account.js';
import {
  consumeSelectedLegacyPreparations,
  getLegacyPreparationChoiceLabel,
  purchaseLegacyUnlock,
  removeLegacyPreparation,
  resolveLegacyPreparationSelection,
  setLegacyPreparationChoice,
  selectLegacyPreparation,
  type LegacyPreparationSelectionFailureReason,
  type LegacyUnlockPurchaseFailureReason
} from '../../../packages/engines/game-engine/src/legacy-unlocks.js';
import { InGameShell } from './game-shell/InGameShell';
import {
  createDefaultCharacterCreationFormState,
  validateCharacterCreationForm
} from './game-shell/characterCreationForm';
import { CharacterCreationScreen } from './game-shell/components/CharacterCreationScreen';
import { LoadGameScreen } from './game-shell/components/LoadGameScreen';
import { LocalAccountAccessScreen } from './game-shell/components/LocalAccountAccessScreen';
import { MainMenuScreen, type LauncherSectionId } from './game-shell/components/MainMenuScreen';
import { SettingsScreen } from './game-shell/components/SettingsScreen';
import { createNewGameSnapshot } from './game-shell/newGameSnapshot';
import {
  completeNewCampaignAttempt,
  prepareNewCampaignAttempt
} from './game-shell/newCampaignAttemptCoordinator.js';
import {
  loadAccountProfile,
  saveAccountProfile
} from './game-shell/accountProfileManager.js';
import {
  MALFORMED_AUTH_NOTICE,
  bootstrapLauncherAuth,
  createLocalAccount,
  deleteLocalAccount,
  signInLocalAccount,
  signOutLauncherSession,
  type LauncherAccountDeletionResult,
  type LauncherAccountResetResult,
  type LauncherAuthResult,
  type LauncherRuntimeSession,
  resetLocalAccount
} from './game-shell/launcherAuthManager.js';
import {
  archiveActiveRun,
  consumeRetiredRunInheritanceUse,
  purgeBlockedRunSlot,
  resolveEligibleHeirSources,
  resolveHeirSourceById
} from './game-shell/runLifecycle.js';
import {
  buildSaveMetadata,
  completeCampaignPublicationConsumers,
  deleteSave,
  listSaves,
  loadSave,
  loadSaveWithAuthority,
  publishSave,
  recoverPendingCampaignPublications,
  type CampaignPublicationConsumerPlan,
  type LoadedCampaignSave,
  type PublishedCampaignSave
} from './game-shell/saveManager';
import {
  createAccountAccessState,
  createEmptySaveSlotSummaries,
  createInitialGameShellState,
  gameShellReducer,
  getPreferredLoadSlotId,
  getPreferredSaveSlotId,
  getSaveSlotLabel,
  type GameShellNotice,
  type GameShellState,
  type ManualSaveSlotId,
  type SaveSlotId,
  type SaveSlotSummary
} from './game-shell/state';

type ThemeMode = 'dark' | 'light';
type ThemePreference = ThemeMode | 'system';
type HourFormatPreference = '12' | '24';

type LauncherTimeSettings = {
  timeZone: string;
  hourFormat: HourFormatPreference;
};

const THEME_STORAGE_KEY = 'cataclysm-rpg.theme-mode';
const TIME_SETTINGS_STORAGE_KEY = 'cataclysm-rpg.launcher-time-settings.v1';

function resolveSystemTheme(): ThemeMode {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'dark';
  }

  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function readInitialThemePreference(): ThemePreference {
  if (typeof window === 'undefined') {
    return 'system';
  }

  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

    if (storedTheme === 'light' || storedTheme === 'dark' || storedTheme === 'system') {
      return storedTheme;
    }
  } catch {
    return 'system';
  }

  return 'system';
}

function resolveDefaultTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function readInitialTimeSettings(): LauncherTimeSettings {
  const fallback: LauncherTimeSettings = {
    timeZone: resolveDefaultTimeZone(),
    hourFormat: '12'
  };

  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(TIME_SETTINGS_STORAGE_KEY);

    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw) as Partial<LauncherTimeSettings>;

    return {
      timeZone:
        typeof parsed.timeZone === 'string' && parsed.timeZone.trim()
          ? parsed.timeZone
          : fallback.timeZone,
      hourFormat: parsed.hourFormat === '24' ? '24' : '12'
    };
  } catch {
    return fallback;
  }
}

function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

function resolveClockTimeZone(timeZone: string): string {
  const trimmed = timeZone.trim();
  return trimmed && isValidTimeZone(trimmed) ? trimmed : resolveDefaultTimeZone();
}

function formatLauncherClock(
  now: Date,
  timeSettings: LauncherTimeSettings
): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: timeSettings.hourFormat === '12',
    timeZone: resolveClockTimeZone(timeSettings.timeZone)
  }).format(now);
}

function formatLauncherClockTitle(
  now: Date,
  timeSettings: LauncherTimeSettings
): string {
  const resolvedTimeZone = resolveClockTimeZone(timeSettings.timeZone);

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'full',
    timeStyle: 'long',
    hour12: timeSettings.hourFormat === '12',
    timeZone: resolvedTimeZone
  }).format(now);
}

function buildStorageNotice(action: string, error: unknown): GameShellNotice {
  const detail =
    error instanceof Error
      ? error.message
      : 'The browser blocked localStorage access for this page.';

  return {
    tone: 'warning',
    title: 'Local Save Storage Unavailable',
    detail: `Could not ${action} browser save data. ${detail}`
  };
}

function buildAuthNotice(
  title: string,
  detail: string,
  tone: GameShellNotice['tone'] = 'warning'
): GameShellNotice {
  return {
    tone,
    title,
    detail
  };
}

function buildLegacyPurchaseFailureNotice(
  error: LegacyUnlockPurchaseFailureReason
): GameShellNotice {
  switch (error) {
    case 'unknown_unlock':
      return buildAuthNotice(
        'Unlock Not Found',
        'That Legacy unlock is not available in this catalog.'
      );
    case 'max_rank':
      return buildAuthNotice(
        'Legacy Complete',
        'That Legacy unlock is already maxed.'
      );
    case 'unsupported_requirement':
      return buildAuthNotice(
        'Requirement Not Ready',
        'That Legacy unlock depends on a future account requirement.'
      );
    case 'ineligible':
      return buildAuthNotice(
        'Requirements Unmet',
        'Finish the listed Legacy requirement before purchasing.'
      );
    case 'insufficient_legacy':
      return buildAuthNotice(
        'Not Enough Prestige',
        'Earn more Prestige before purchasing this Legacy unlock.'
      );
    case 'invalid_cost':
      return buildAuthNotice(
        'Purchase Unavailable',
        'That Legacy unlock has an invalid cost definition.'
      );
  }

  return buildAuthNotice(
    'Purchase Unavailable',
    'That Legacy unlock cannot be purchased right now.'
  );
}

function buildLegacyPreparationFailureNotice(
  error: LegacyPreparationSelectionFailureReason
): GameShellNotice {
  switch (error) {
    case 'unknown_unlock':
      return buildAuthNotice(
        'Preparation Not Found',
        'That Legacy preparation is not available in this catalog.'
      );
    case 'not_preparation':
      return buildAuthNotice(
        'Preparation Unavailable',
        'That Legacy unlock cannot be prepared for the next heir.'
      );
    case 'not_owned':
      return buildAuthNotice(
        'Preparation Locked',
        'Purchase that preparation before selecting it for the next heir.'
      );
    case 'choice_required':
      return buildAuthNotice(
        'Choice Required',
        'That preparation needs a choice selector before it can be prepared.'
      );
    case 'invalid_choice':
      return buildAuthNotice(
        'Choice Unavailable',
        'That Legacy preparation choice is not available.'
      );
    case 'selection_unavailable':
      return buildAuthNotice(
        'Selection Unavailable',
        'That preparation cannot be finalized from this panel yet.'
      );
    case 'duplicate_selection':
      return buildAuthNotice(
        'Already Selected',
        'That preparation is already set aside for the next heir.'
      );
    case 'capacity_full':
      return buildAuthNotice(
        'Preparation Capacity Full',
        'Remove a selected preparation or increase Prepared Lineage first.'
      );
  }

  return buildAuthNotice(
    'Preparation Unavailable',
    'That preparation cannot be selected right now.'
  );
}

function listSignedInSlotsWithFallback(
  launcherSession: LauncherRuntimeSession,
  action: string,
  fallbackAccountProfile: ReturnType<typeof createDefaultAccountProfileState>
): {
  accountProfile: ReturnType<typeof createDefaultAccountProfileState>;
  slots: ReturnType<typeof createEmptySaveSlotSummaries>;
  notice: GameShellNotice | null;
} {
  try {
    const accountProfile = repairMandatoryCampaignConsumers(
      loadAccountProfile(launcherSession.accountId)
    );
    return {
      accountProfile,
      slots: listSaves(accountProfile.accountId),
      notice: null
    };
  } catch (error) {
    return {
      accountProfile: fallbackAccountProfile,
      slots: createEmptySaveSlotSummaries(),
      notice: buildStorageNotice(action, error)
    };
  }
}

function createAppState(_: undefined): GameShellState {
  try {
    const bootstrap = bootstrapLauncherAuth();

    if (bootstrap.mode === 'signed_in') {
      const accountProfile = repairMandatoryCampaignConsumers(
        bootstrap.accountProfile
      );
      return createInitialGameShellState(
        bootstrap.session,
        accountProfile,
        listSaves(accountProfile.accountId),
        bootstrap.notice
          ? buildAuthNotice('Local Sign-In Reset', bootstrap.notice)
          : null
      );
    }

    return createAccountAccessState(
      bootstrap.mode,
      bootstrap.accounts,
      bootstrap.notice ? buildAuthNotice('Local Sign-In Reset', bootstrap.notice) : null
    );
  } catch (error) {
    return createAccountAccessState(
      'create_first_account',
      [],
      buildStorageNotice('read launcher account data', error)
    );
  }
}

function applyVerifiedPublicationToAccount(
  accountProfile: ReturnType<typeof createDefaultAccountProfileState>,
  snapshot: ReturnType<typeof createNewGameSnapshot>,
  publication: VerifiedCampaignPublication,
  options: {
    slotId: SaveSlotId;
    suppressLegacyRewards?: boolean;
  }
): {
  accountProfile: ReturnType<typeof createDefaultAccountProfileState>;
  snapshot: ReturnType<typeof createNewGameSnapshot>;
} {
  const evaluated = evaluateAchievementProgress(snapshot, accountProfile, {
    slotId: options.slotId,
    touchHistory: true,
    recordedAt: publication.publishedAt,
    suppressLegacyRewards: options.suppressLegacyRewards ?? false
  });
  const payloadFingerprint = buildAccountPublicationFingerprint(
    evaluated.nextSnapshot,
    options.slotId
  );
  let nextProfile: AccountProfileState = {
    ...evaluated.nextAccountProfile,
    lastPlayedAt: publication.publishedAt
  };

  for (const kind of [
    'active_history',
    'account_achievements',
    'legacy_rewards',
    'last_played'
  ] as const) {
    nextProfile = recordCampaignPublicationConsumer(
      nextProfile,
      publication,
      kind,
      payloadFingerprint,
      {
        status: 'applied'
      }
    );
  }

  return {
    accountProfile: saveAccountProfile(nextProfile),
    snapshot: evaluated.nextSnapshot
  };
}

function buildAccountPublicationFingerprint(
  snapshot: ReturnType<typeof createNewGameSnapshot>,
  slotId: SaveSlotId
): string {
  return JSON.stringify({
    slotId,
    capturedAtTick: snapshot.capturedAtTick,
    characterAchievementIds:
      snapshot.playerState.achievements.unlocked.map(
        (entry) => entry.achievementId
      )
  });
}

function buildAccountPublicationConsumerPlans(
  snapshot: ReturnType<typeof createNewGameSnapshot>,
  slotId: SaveSlotId
): CampaignPublicationConsumerPlan[] {
  const payloadFingerprint =
    buildAccountPublicationFingerprint(snapshot, slotId);
  return (
    [
      'active_history',
      'account_achievements',
      'legacy_rewards',
      'last_played'
    ] as const
  ).map((kind) => ({ kind, payloadFingerprint }));
}

function hasAppliedCampaignPublicationConsumer(
  profile: AccountProfileState,
  publicationId: string,
  kind: CampaignPublicationConsumerPlan['kind']
): boolean {
  return (profile.campaignPublicationReceipts ?? []).some(
    (receipt) =>
      receipt.publicationId === publicationId &&
      receipt.kind === kind &&
      receipt.status === 'applied'
  );
}

function buildRecoveryPendingNotice(): GameShellNotice {
  return {
    tone: 'danger',
    title: 'Recovery Repair Required',
    detail:
      'This active campaign has a nonterminal defeat with no verified safe destination. Ordinary play, saving, and retirement remain blocked until deterministic recovery repair completes.'
  };
}

function repairMandatoryCampaignConsumers(
  accountProfile: ReturnType<typeof createDefaultAccountProfileState>
): ReturnType<typeof createDefaultAccountProfileState> {
  const durableRecoveries = recoverPendingCampaignPublications(
    accountProfile.accountId
  );
  let nextProfile = accountProfile;
  for (const recovery of durableRecoveries) {
    for (const plan of recovery.consumerPlans) {
      nextProfile = recordCampaignPublicationConsumer(
        nextProfile,
        recovery.publication,
        plan.kind,
        plan.payloadFingerprint,
        { status: 'pending' }
      );
    }
  }

  const pendingReceipts = (
    nextProfile.campaignPublicationReceipts ?? []
  ).filter((receipt) => receipt.status === 'pending');

  for (const receipt of pendingReceipts) {
    const currentReceipt = (
      nextProfile.campaignPublicationReceipts ?? []
    ).find((entry) => entry.consumerId === receipt.consumerId);
    if (currentReceipt?.status === 'applied') {
      continue;
    }
    const loadedEntry = listSaves(accountProfile.accountId)
      .filter((slot) => slot.status === 'ready')
      .map((slot) => ({
        slotId: slot.id,
        loaded: loadSaveWithAuthority(
          accountProfile.accountId,
          slot.id,
          { allowClosed: true }
        )
      }))
      .find(
        (candidate) =>
          candidate.loaded?.publication.publicationId ===
          receipt.publicationId
      );

    if (!loadedEntry?.loaded) {
      continue;
    }
    const loaded = loadedEntry.loaded;

    if (
      receipt.kind === 'active_history' ||
      receipt.kind === 'account_achievements' ||
      receipt.kind === 'legacy_rewards' ||
      receipt.kind === 'last_played'
    ) {
      nextProfile = applyVerifiedPublicationToAccount(
        nextProfile,
        loaded.snapshot,
        loaded.publication,
        {
          slotId: loadedEntry.slotId
        }
      ).accountProfile;
      continue;
    }

    if (receipt.kind === 'preparation_consumption') {
      nextProfile =
        consumeSelectedLegacyPreparations(nextProfile).profile;
    } else if (receipt.kind === 'inheritance_consumption') {
      const sourceRunId =
        loaded.snapshot.playerState.saveMeta.sourceRunId;
      const source = resolveHeirSourceById(
        nextProfile,
        sourceRunId
      );
      if (source) {
        nextProfile = consumeRetiredRunInheritanceUse(
          nextProfile,
          {
            characterId: source.characterId,
            recordedAt: loaded.publication.publishedAt
          }
        ).accountProfile;
      }
    } else if (receipt.kind === 'retirement_settlement') {
      const archived = archiveActiveRun({
        accountId: accountProfile.accountId,
        accountProfile: nextProfile,
        snapshot: loaded.snapshot,
        archiveReason: 'retired',
        fallbackSlotId: loadedEntry.slotId,
        verifiedTerminalPublication: loaded.publication,
        persistAccountProfile: false,
        deferSlotDeletion: true
      });
      nextProfile = recordCampaignPublicationConsumer(
        archived.accountProfile,
        loaded.publication,
        'estate',
        receipt.payloadFingerprint,
        { status: 'applied' }
      );
    } else {
      continue;
    }

    nextProfile = recordCampaignPublicationConsumer(
      nextProfile,
      loaded.publication,
      receipt.kind,
      receipt.payloadFingerprint,
      { status: 'applied' }
    );
  }

  const saved = saveAccountProfile(nextProfile);
  for (const recovery of durableRecoveries) {
    const appliedKinds = recovery.consumerPlans
      .filter((plan) =>
        (saved.campaignPublicationReceipts ?? []).some(
          (receipt) =>
            receipt.publicationId ===
              recovery.publication.publicationId &&
            receipt.kind === plan.kind &&
            receipt.status === 'applied'
        )
      )
      .map((plan) => plan.kind);
    if (
      recovery.terminal &&
      recovery.consumerPlans.every((plan) =>
        appliedKinds.includes(plan.kind)
      )
    ) {
      deleteCampaignSaveAddresses(
        accountProfile.accountId,
        recovery.publication.campaignId
      );
    }
    completeCampaignPublicationConsumers(
      accountProfile.accountId,
      recovery.publication.publicationId,
      appliedKinds
    );
  }
  return saved;
}

function deleteCampaignSaveAddresses(
  accountId: string,
  campaignId: string
): void {
  for (const slot of listSaves(accountId)) {
    if (slot.status !== 'ready') {
      continue;
    }
    const loaded = loadSaveWithAuthority(accountId, slot.id, {
      allowClosed: true
    });
    if (
      loaded?.snapshot.campaignIdentity?.campaignId === campaignId
    ) {
      deleteSave(accountId, slot.id);
    }
  }
}

function formatSaveNoticeTimestamp(savedAt: string | null, savedLabel: string | null): string {
  if (savedLabel) {
    return savedLabel;
  }

  if (!savedAt) {
    return 'an unknown time';
  }

  const parsed = new Date(savedAt);

  if (Number.isNaN(parsed.valueOf())) {
    return 'an unknown time';
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(parsed);
}

function formatSaveDestination(slotId: SaveSlotId): string {
  return slotId === 'quick-save' ? 'quicksave' : getSaveSlotLabel(slotId).toLowerCase();
}

function buildArchivedRunNotice(
  snapshot: ReturnType<typeof createNewGameSnapshot>,
  archiveReason: 'retired' | 'dead' | 'hardcore_dead',
  legacyGranted: number
): GameShellNotice {
  const playerName = snapshot.playerState.coreData.playerName;
  const rewardText =
    legacyGranted > 0 ? ` Legacy granted: ${legacyGranted}.` : '';

  if (archiveReason === 'retired') {
    return {
      tone: 'success',
      title: 'Character Retired',
      detail: `${playerName} was entered into the Chronicle as a retired life. All active save slots for this run were freed.${rewardText}`
    };
  }

  return {
    tone: 'warning',
    title: archiveReason === 'hardcore_dead' ? 'Hardcore Death Recorded' : 'Character Death Recorded',
    detail: `${playerName}'s run was archived after death and its active save slots were freed.${rewardText}`
  };
}

function buildBlockedRunNotice(
  slotId: SaveSlotId,
  outcome: 'archived' | 'deleted'
): GameShellNotice {
  return {
    tone: 'warning',
    title: outcome === 'archived' ? 'Archived Run Cleared' : 'Deleted Run Cleared',
    detail:
      outcome === 'archived'
        ? `${getSaveSlotLabel(slotId)} belonged to a run already archived in the Chronicle and was removed from playable saves.`
        : `${getSaveSlotLabel(slotId)} belonged to a run already removed from the active ledger and was cleared from playable saves.`
  };
}

function buildSaveStatusNotice(slot: Pick<SaveSlotSummary, 'id' | 'playerName' | 'lastSavedAt' | 'lastSavedLabel'>): GameShellNotice {
  const playerName = slot.playerName ?? 'Unknown character';
  const savedAt = formatSaveNoticeTimestamp(slot.lastSavedAt, slot.lastSavedLabel);
  const message = `Game Data for ${playerName} saved to ${formatSaveDestination(slot.id)} at ${savedAt}.`;

  return {
    tone: 'accent',
    title: 'Game Data Saved',
    detail: message,
    message,
    compact: true,
    autoDismissMs: 15000
  };
}

function LegacyApp() {
  const [state, dispatch] = useReducer(gameShellReducer, undefined, createAppState);
  const [themePreference, setThemePreference] = useState<ThemePreference>(readInitialThemePreference);
  const [systemTheme, setSystemTheme] = useState<ThemeMode>(resolveSystemTheme);
  const [timeSettings, setTimeSettings] = useState<LauncherTimeSettings>(readInitialTimeSettings);
  const [clockNow, setClockNow] = useState(() => new Date());
  const [launcherSection, setLauncherSection] = useState<LauncherSectionId>('characters');
  const themeMode: ThemeMode =
    themePreference === 'system' ? systemTheme : themePreference;
  const clockLabel = formatLauncherClock(clockNow, timeSettings);
  const clockTitle = formatLauncherClockTitle(clockNow, timeSettings);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    document.documentElement.dataset.theme = themeMode;
    document.documentElement.style.colorScheme = themeMode;

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, themePreference);
      } catch {
        // Theme persistence is optional when browser storage is blocked.
      }
    }
  }, [themeMode, themePreference]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const syncSystemTheme = () => {
      setSystemTheme(mediaQuery.matches ? 'light' : 'dark');
    };

    syncSystemTheme();
    mediaQuery.addEventListener('change', syncSystemTheme);

    return () => {
      mediaQuery.removeEventListener('change', syncSystemTheme);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.setItem(TIME_SETTINGS_STORAGE_KEY, JSON.stringify(timeSettings));
    } catch {
      // Time preference persistence is optional when browser storage is blocked.
    }
  }, [timeSettings]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const intervalId = window.setInterval(() => {
      setClockNow(new Date());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const autoDismissMs = state.notice?.autoDismissMs ?? null;

    if (!autoDismissMs || autoDismissMs <= 0) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      dispatch({ type: 'SET_NOTICE', notice: null });
    }, autoDismissMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [state.notice]);

  const toggleThemeMode = () => {
    setThemePreference((currentTheme) => {
      const resolvedTheme = currentTheme === 'system' ? resolveSystemTheme() : currentTheme;
      return resolvedTheme === 'dark' ? 'light' : 'dark';
    });
  };

  const updateTimeZone = (timeZone: string) => {
    setTimeSettings((current) => ({
      ...current,
      timeZone
    }));
  };

  const updateHourFormat = (hourFormat: HourFormatPreference) => {
    setTimeSettings((current) => ({
      ...current,
      hourFormat
    }));
  };

  const dismissNotice = () => {
    dispatch({ type: 'SET_NOTICE', notice: null });
  };

  const showAccountAccess = (notice: GameShellNotice | null = null) => {
    try {
      const bootstrap = bootstrapLauncherAuth();
      const bootstrapNotice =
        bootstrap.notice
          ? buildAuthNotice('Local Sign-In Reset', bootstrap.notice)
          : null;

      if (bootstrap.mode === 'signed_in') {
        const next = listSignedInSlotsWithFallback(
          bootstrap.session,
          'read launcher account data',
          bootstrap.accountProfile
        );
        dispatch({
          type: 'SHOW_MAIN_MENU',
          launcherSession: bootstrap.session,
          accountProfile: next.notice ? bootstrap.accountProfile : next.accountProfile,
          slots: next.slots,
          notice: next.notice ?? notice ?? bootstrapNotice
        });
        return;
      }

      dispatch({
        type: 'SHOW_ACCOUNT_ACCESS',
        accessMode: bootstrap.mode,
        accounts: bootstrap.accounts,
        notice: notice ?? bootstrapNotice
      });
    } catch (error) {
      dispatch({
        type: 'SHOW_ACCOUNT_ACCESS',
        accessMode: 'create_first_account',
        accounts: [],
        notice: buildStorageNotice('read launcher account data', error)
      });
    }
  };

  const showSignedInMainMenu = (
    launcherSession: LauncherRuntimeSession,
    fallbackAccountProfile: ReturnType<typeof createDefaultAccountProfileState>,
    notice: GameShellNotice | null = null,
    targetLauncherSection?: LauncherSectionId
  ) => {
    if (targetLauncherSection) {
      setLauncherSection(targetLauncherSection);
    }

    const next = listSignedInSlotsWithFallback(
      launcherSession,
      'read launcher account data',
      fallbackAccountProfile
    );
    dispatch({
      type: 'SHOW_MAIN_MENU',
      launcherSession,
      accountProfile: next.notice ? fallbackAccountProfile : next.accountProfile,
      slots: next.slots,
      notice: next.notice ?? notice
    });
  };

  const enterGame = (
    launcherSession: LauncherRuntimeSession,
    accountProfile: ReturnType<typeof createDefaultAccountProfileState>,
    slotId: SaveSlotId,
    snapshot: ReturnType<typeof createNewGameSnapshot>,
    campaignSessionControl: CampaignSessionControl,
    notice: GameShellNotice | null
  ) => {
    const next = listSignedInSlotsWithFallback(
      launcherSession,
      'read launcher account data',
      accountProfile
    );
    if (
      !next.notice &&
      hasPendingMandatoryCampaignConsumers(next.accountProfile)
    ) {
      dispatch({
        type: 'SHOW_MAIN_MENU',
        launcherSession,
        accountProfile: next.accountProfile,
        slots: next.slots,
        notice: {
          tone: 'warning',
          title: 'Campaign Account Repair Pending',
          detail:
            'A published campaign still has mandatory preparation or inheritance account work. Repair that campaign before starting another character.'
        }
      });
      return;
    }
    dispatch({
      type: 'ENTER_GAME',
      launcherSession,
      accountProfile: next.notice ? accountProfile : next.accountProfile,
      slots: next.slots,
      slotId,
      snapshot,
      campaignSessionControl,
      notice: next.notice ?? notice
    });
  };

  const openCharacterCreation = (
    launcherSession: LauncherRuntimeSession,
    accountProfile: ReturnType<typeof createDefaultAccountProfileState>,
    targetSlotId?: ManualSaveSlotId
  ) => {
    const next = listSignedInSlotsWithFallback(
      launcherSession,
      'read launcher account data',
      accountProfile
    );
    if (
      !next.notice &&
      hasPendingMandatoryCampaignConsumers(next.accountProfile)
    ) {
      dispatch({
        type: 'SHOW_MAIN_MENU',
        launcherSession,
        accountProfile: next.accountProfile,
        slots: next.slots,
        notice: {
          tone: 'warning',
          title: 'Campaign Account Repair Pending',
          detail:
            'Finish the pending published-campaign account repair before selecting preparations for another character.'
        }
      });
      return;
    }
    dispatch({
      type: 'OPEN_CHARACTER_CREATION',
      launcherSession,
      accountProfile: next.notice ? accountProfile : next.accountProfile,
      slots: next.slots,
      form: createDefaultCharacterCreationFormState(
        targetSlotId ?? getPreferredSaveSlotId(next.slots)
      ),
      notice: next.notice
    });
  };

  const openLoadGame = (
    launcherSession: LauncherRuntimeSession,
    accountProfile: ReturnType<typeof createDefaultAccountProfileState>
  ) => {
    const next = listSignedInSlotsWithFallback(
      launcherSession,
      'read launcher account data',
      accountProfile
    );
    dispatch({
      type: 'OPEN_LOAD_GAME',
      launcherSession,
      accountProfile: next.notice ? accountProfile : next.accountProfile,
      slots: next.slots,
      selectedSlotId: getPreferredLoadSlotId(next.slots),
      notice: next.notice
    });
  };

  const openSettings = (
    launcherSession: LauncherRuntimeSession,
    accountProfile: ReturnType<typeof createDefaultAccountProfileState>
  ) => {
    const next = listSignedInSlotsWithFallback(
      launcherSession,
      'read launcher account data',
      accountProfile
    );
    dispatch({
      type: 'OPEN_SETTINGS',
      launcherSession,
      accountProfile: next.notice ? accountProfile : next.accountProfile,
      slots: next.slots,
      notice: next.notice
    });
  };

  const finalizeAuthResult = (
    result: LauncherAuthResult,
    successNotice: GameShellNotice,
    failureTitle: string
  ): LauncherAuthResult => {
    if (!result.ok) {
      if (result.message === MALFORMED_AUTH_NOTICE) {
        showAccountAccess(buildAuthNotice('Local Sign-In Reset', result.message));
      } else {
        dispatch({
          type: 'SET_NOTICE',
          notice: buildAuthNotice(failureTitle, result.message)
        });
      }

      return result;
    }

    showSignedInMainMenu(result.session, result.accountProfile, successNotice);
    return result;
  };

  const handleSignIn = async (options: {
    accountId: string;
    password: string;
    stayLoggedIn: boolean;
  }): Promise<LauncherAuthResult> => {
    try {
      const result = await signInLocalAccount(options);
      return finalizeAuthResult(result, {
        tone: 'success',
        title: 'Signed In',
        detail: `${result.ok ? result.accountProfile.displayName : 'This account'} is now signed in on this device.`
      }, 'Could Not Sign In');
    } catch (error) {
      const notice = buildStorageNotice('sign in to a local account', error);
      dispatch({ type: 'SET_NOTICE', notice });
      return {
        ok: false,
        message: notice.detail
      };
    }
  };

  const handleDeleteAccount = async (options: {
    accountId: string;
    password: string;
  }): Promise<LauncherAccountDeletionResult> => {
    try {
      const result = await deleteLocalAccount(options);

      if (!result.ok) {
        if (result.message === MALFORMED_AUTH_NOTICE) {
          showAccountAccess(buildAuthNotice('Sign-In Reset', result.message));
        } else {
          dispatch({
            type: 'SET_NOTICE',
            notice: buildAuthNotice('Could Not Delete Account', result.message)
          });
        }

        return result;
      }

      showAccountAccess({
        tone: 'success',
        title: 'Account Deleted',
        detail: `${result.displayName} was removed from this device.`
      });

      return result;
    } catch (error) {
      const notice = buildStorageNotice('delete a local account', error);
      dispatch({ type: 'SET_NOTICE', notice });
      return {
        ok: false,
        message: notice.detail
      };
    }
  };

  const handleCreateAccount = async (options: {
    displayName: string;
    password: string;
    confirmPassword: string;
    stayLoggedIn: boolean;
  }): Promise<LauncherAuthResult> => {
    try {
      const result = await createLocalAccount(options);
      return finalizeAuthResult(result, {
        tone: 'success',
        title: 'Account Created',
        detail: `${result.ok ? result.accountProfile.displayName : 'The new account'} is ready.`
      }, 'Could Not Create Account');
    } catch (error) {
      const notice = buildStorageNotice('create a local account', error);
      dispatch({ type: 'SET_NOTICE', notice });
      return {
        ok: false,
        message: notice.detail
      };
    }
  };

  const handleLogout = () => {
    if (state.screen === 'ACCOUNT_ACCESS') {
      return;
    }

    try {
      signOutLauncherSession();
      showAccountAccess({
        tone: 'success',
        title: 'Signed Out',
        detail: `${state.accountProfile.displayName} was signed out on this device.`
      });
    } catch (error) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildStorageNotice('sign out of the current account', error)
      });
    }
  };

  const resolveRunEntry = (
    accountProfile: ReturnType<typeof createDefaultAccountProfileState>,
    slotId: SaveSlotId,
    loaded: LoadedCampaignSave
  ):
    | {
        kind: 'enter';
        accountProfile: ReturnType<typeof createDefaultAccountProfileState>;
        snapshot: ReturnType<typeof createNewGameSnapshot>;
        campaignSessionControl: CampaignSessionControl;
        notice?: GameShellNotice;
      }
    | {
        kind: 'blocked';
        accountProfile: ReturnType<typeof createDefaultAccountProfileState>;
        slots: ReturnType<typeof createEmptySaveSlotSummaries>;
        notice: GameShellNotice;
  } => {
    let snapshot = loaded.snapshot;
    let campaignSessionControl = loaded.sessionControl;
    let recoveryNotice: GameShellNotice | undefined;
    const currentAccountProfile = loadAccountProfile(
      accountProfile.accountId
    );
    const blocked = purgeBlockedRunSlot({
      accountId: currentAccountProfile.accountId,
      accountProfile: currentAccountProfile,
      characterId: snapshot.playerState.playerId,
      slotId
    });

    if (blocked) {
      return {
        kind: 'blocked',
        accountProfile: blocked.accountProfile,
        slots: blocked.slots,
        notice: buildBlockedRunNotice(slotId, blocked.outcome)
      };
    }

    if (hasPendingNormalDefeat(snapshot)) {
      try {
        const repaired = completePendingNormalDefeatRecovery(
          campaignSessionControl,
          snapshot
        );
        snapshot = repaired.snapshot;
        campaignSessionControl = repaired.control;
        recoveryNotice = {
          tone: 'warning',
          title: 'Defeat Recovery Repaired',
          detail:
            'A retained nonterminal defeat was repaired at an authoritative known settlement. The repaired state remains unsaved until you save normally.'
        };
      } catch (error) {
        return {
          kind: 'blocked',
          accountProfile: currentAccountProfile,
          slots: listSaves(currentAccountProfile.accountId),
          notice: {
            ...buildRecoveryPendingNotice(),
            detail:
              `${buildRecoveryPendingNotice().detail} ` +
              (error instanceof Error ? error.message : String(error))
          }
        };
      }
    }

    const prepared = applyVerifiedPublicationToAccount(
      currentAccountProfile,
      loaded.snapshot,
      loaded.publication,
      { slotId }
    );

    return {
      kind: 'enter',
      accountProfile: prepared.accountProfile,
      snapshot,
      campaignSessionControl,
      ...(recoveryNotice ? { notice: recoveryNotice } : {})
    };
  };

  const continueLatestGame = () => {
    if (state.screen !== 'MAIN_MENU' && state.screen !== 'SETTINGS') {
      return;
    }

    const next = listSignedInSlotsWithFallback(
      state.launcherSession,
      'read launcher account data',
      state.accountProfile
    );
    const slotId = getPreferredLoadSlotId(next.slots);

    if (!slotId) {
      openCharacterCreation(
        state.launcherSession,
        next.notice ? state.accountProfile : next.accountProfile
      );
      return;
    }

    try {
      const loaded = loadSaveWithAuthority(
        next.accountProfile.accountId,
        slotId
      );

      if (!loaded) {
        dispatch({
          type: 'SHOW_MAIN_MENU',
          launcherSession: state.launcherSession,
          accountProfile: next.notice ? state.accountProfile : next.accountProfile,
          slots: next.slots,
          notice: next.notice ?? {
            tone: 'warning',
            title: 'Latest Save Unavailable',
            detail: 'The most recent save could not be loaded. Use Load Game to inspect the available slots.'
          }
        });
        return;
      }

      const resolved = resolveRunEntry(
        next.accountProfile,
        slotId,
        loaded
      );

      if (resolved.kind === 'blocked') {
        dispatch({
          type: 'SHOW_MAIN_MENU',
          launcherSession: state.launcherSession,
          accountProfile: resolved.accountProfile,
          slots: resolved.slots,
          notice: resolved.notice
        });
        return;
      }

      enterGame(
        state.launcherSession,
        resolved.accountProfile,
        slotId,
        resolved.snapshot,
        resolved.campaignSessionControl,
        resolved.notice ?? {
          tone: 'accent',
          title: 'Continuing Campaign',
          detail: `Continuing ${resolved.snapshot.playerState.coreData.playerName} from ${getSaveSlotLabel(slotId)}.`
        }
      );
    } catch (error) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildStorageNotice('continue the most recent game', error)
      });
    }
  };

  const attemptCreateGame = (
    forceOverwrite: boolean,
    options: { hasSelectableBackstories?: boolean } = {}
  ) => {
    if (state.screen !== 'CHARACTER_CREATION') {
      return;
    }

    const playerName = state.form.playerName.trim();
    const validation = validateCharacterCreationForm({
      ...state.form,
      playerName
    }, {
      accountProfile: state.accountProfile,
      ...(typeof options.hasSelectableBackstories === 'boolean'
        ? { hasSelectableBackstories: options.hasSelectableBackstories }
        : {})
    });

    if (!validation.isValid) {
      dispatch({
        type: 'SET_NOTICE',
        notice: {
          tone: 'warning',
          title: 'Character Creation Incomplete',
          detail: 'Complete the required character fields before starting a new campaign.'
        }
      });
      return;
    }

    const selectedSlot = state.slots.find((slot) => slot.id === state.form.saveSlotId);

    if (selectedSlot?.hasSave && !forceOverwrite) {
      dispatch({
        type: 'SET_CHARACTER_OVERWRITE',
        slotId: state.form.saveSlotId
      });
      return;
    }

    let pendingNewGamePublication: VerifiedCampaignPublication | null = null;
    let pendingNewGameFingerprint = '';
    let pendingInheritanceConsumer = false;
    let pendingNewGameConsumerPlans: CampaignPublicationConsumerPlan[] = [];

    try {
      const preparationSelection = resolveLegacyPreparationSelection(state.accountProfile);
      const selectedSourceRunId = state.form.sourceRunId.trim();
      const selectedHeirSource = selectedSourceRunId
        ? resolveHeirSourceById(state.accountProfile, selectedSourceRunId)
        : null;
      const normalizedForm = {
        ...state.form,
        playerName,
        sourceRunId: selectedSourceRunId
      };
      const newGameFingerprint = JSON.stringify({
        selectedPreparationUnlockIds:
          preparationSelection.selectedUnlockIds,
        selectedPreparationChoicePayloads:
          preparationSelection.selectedChoicePayloads,
        sourceRunId: selectedSourceRunId || null
      });
      const attempt = prepareNewCampaignAttempt({
        accountId: state.accountProfile.accountId,
        slotId: state.form.saveSlotId,
        normalizedInput: {
          form: normalizedForm,
          preparationSelection: {
            unlockIds: preparationSelection.selectedUnlockIds,
            choices: preparationSelection.selectedChoicePayloads
          },
          hasSelectableBackstories:
            options.hasSelectableBackstories ?? null
        },
        prepare: () => {
          if (selectedSourceRunId && !selectedHeirSource) {
            throw new Error(
              'The selected lineage source is no longer available for this new-campaign attempt.'
            );
          }
          const snapshot = createNewGameSnapshot(
            normalizedForm,
            state.accountProfile.accountId,
            {
              appliedLegacyPreparationIds:
                preparationSelection.selectedUnlockIds,
              appliedLegacyPreparationChoices:
                preparationSelection.selectedChoicePayloads,
              accountProfile: state.accountProfile,
              ...(typeof options.hasSelectableBackstories === 'boolean'
                ? { hasSelectableBackstories: options.hasSelectableBackstories }
                : {}),
              ...(selectedHeirSource
                ? { sourceRunId: selectedSourceRunId }
                : {}),
              ...(selectedHeirSource &&
              selectedHeirSource.lineageId !== state.form.lineageId
                ? { crossLineageStart: true }
                : {})
            }
          );
          const characterPrepared =
            prepareCharacterAchievementProgress(snapshot);
          const consumerPlans = [
            ...buildAccountPublicationConsumerPlans(
              characterPrepared.snapshot,
              state.form.saveSlotId
            ),
            {
              kind: 'preparation_consumption' as const,
              payloadFingerprint: newGameFingerprint
            },
            ...(selectedHeirSource
              ? [
                  {
                    kind: 'inheritance_consumption' as const,
                    payloadFingerprint: newGameFingerprint
                  }
                ]
              : [])
          ];
          return {
            snapshot: characterPrepared.snapshot,
            consumerPlans
          };
        }
      });
      pendingNewGameConsumerPlans = attempt.consumerPlans;
      pendingNewGameFingerprint =
        attempt.consumerPlans.find(
          (plan) => plan.kind === 'preparation_consumption'
        )?.payloadFingerprint ?? newGameFingerprint;
      pendingInheritanceConsumer = attempt.consumerPlans.some(
        (plan) => plan.kind === 'inheritance_consumption'
      );
      const published = attempt.recoveredPublication ?? publishSave(
        state.accountProfile.accountId,
        state.form.saveSlotId,
        attempt.snapshot,
        buildSaveMetadata(
          state.form.saveSlotId,
          attempt.snapshot
        ),
        {
          consumerPlans: pendingNewGameConsumerPlans,
          newCampaignAttemptId: attempt.attemptId
        }
      );
      if (!published.publication) {
        throw new Error(
          'New campaign publication did not create authoritative head.'
        );
      }

      pendingNewGamePublication = published.publication;

      const projected = applyVerifiedPublicationToAccount(
        state.accountProfile,
        published.snapshot,
        published.publication,
        {
          slotId: state.form.saveSlotId,
          suppressLegacyRewards: true
        }
      );
      const preparationAlreadyApplied =
        hasAppliedCampaignPublicationConsumer(
          projected.accountProfile,
          published.publication.publicationId,
          'preparation_consumption'
        );
      const consumed = preparationAlreadyApplied
        ? { profile: projected.accountProfile }
        : consumeSelectedLegacyPreparations(projected.accountProfile);
      let accountAfterMandatoryConsumers = consumed.profile;
      const retainedSourceRunId =
        published.snapshot.playerState.saveMeta.sourceRunId;
      const retainedHeirSource = retainedSourceRunId
        ? resolveHeirSourceById(
            accountAfterMandatoryConsumers,
            retainedSourceRunId
          )
        : null;
      const inheritanceAlreadyApplied =
        hasAppliedCampaignPublicationConsumer(
          accountAfterMandatoryConsumers,
          published.publication.publicationId,
          'inheritance_consumption'
        );
      if (
        pendingInheritanceConsumer &&
        !inheritanceAlreadyApplied &&
        !retainedHeirSource
      ) {
        throw new Error(
          'The retained inheritance source is unavailable; new-campaign consumer repair remains pending.'
        );
      }
      if (
        pendingInheritanceConsumer &&
        !inheritanceAlreadyApplied &&
        retainedHeirSource
      ) {
        accountAfterMandatoryConsumers =
          consumeRetiredRunInheritanceUse(
            accountAfterMandatoryConsumers,
            {
              characterId: retainedHeirSource.characterId,
              recordedAt: published.publication.publishedAt
            }
          ).accountProfile;
      }
      accountAfterMandatoryConsumers =
        recordCampaignPublicationConsumer(
          accountAfterMandatoryConsumers,
          published.publication,
          'preparation_consumption',
          pendingNewGameFingerprint,
          { status: 'applied' }
        );
      if (selectedHeirSource) {
        accountAfterMandatoryConsumers =
          recordCampaignPublicationConsumer(
            accountAfterMandatoryConsumers,
            published.publication,
            'inheritance_consumption',
            pendingNewGameFingerprint,
            { status: 'applied' }
          );
      }
      const savedProfile = saveAccountProfile(
        accountAfterMandatoryConsumers
      );
      completeCampaignPublicationConsumers(
        state.accountProfile.accountId,
        published.publication.publicationId,
        pendingNewGameConsumerPlans.map((plan) => plan.kind)
      );
      completeNewCampaignAttempt(
        state.accountProfile.accountId,
        state.form.saveSlotId,
        attempt.attemptId
      );

      enterGame(state.launcherSession, savedProfile, state.form.saveSlotId, projected.snapshot, published.sessionControl, {
        tone: 'success',
        title: 'Campaign Started',
        detail: `${playerName} was written to ${selectedSlot?.label ?? state.form.saveSlotId} and entered the world.`
      });
    } catch (error) {
      if (pendingNewGamePublication) {
        try {
          let pendingProfile = recordCampaignPublicationConsumer(
            loadAccountProfile(state.accountProfile.accountId),
            pendingNewGamePublication,
            'preparation_consumption',
            pendingNewGameFingerprint,
            {
              status: 'pending',
              error:
                error instanceof Error
                  ? error.message
                  : String(error)
            }
          );
          if (pendingInheritanceConsumer) {
            pendingProfile = recordCampaignPublicationConsumer(
              pendingProfile,
              pendingNewGamePublication,
              'inheritance_consumption',
              pendingNewGameFingerprint,
              {
                status: 'pending',
                error:
                  error instanceof Error
                    ? error.message
                    : String(error)
              }
            );
          }
          saveAccountProfile(pendingProfile);
        } catch {
          // The published campaign remains authoritative even when the
          // account-repair receipt itself cannot be persisted.
        }
      }
      dispatch({
        type: 'SET_NOTICE',
        notice: buildStorageNotice('create or save a new game', error)
      });
    }
  };

  const loadSelectedGame = () => {
    if (state.screen !== 'LOAD_GAME') {
      return;
    }

    if (!state.selectedSlotId) {
      dispatch({
        type: 'SET_NOTICE',
        notice: {
          tone: 'warning',
          title: 'No Save Selected',
          detail: 'Choose an occupied slot before attempting to load.'
        }
      });
      return;
    }

    try {
      const loaded = loadSaveWithAuthority(
        state.accountProfile.accountId,
        state.selectedSlotId
      );

      if (!loaded) {
        const next = listSignedInSlotsWithFallback(
          state.launcherSession,
          'read launcher account data',
          state.accountProfile
        );
        dispatch({
          type: 'OPEN_LOAD_GAME',
          launcherSession: state.launcherSession,
          accountProfile: next.notice ? state.accountProfile : next.accountProfile,
          slots: next.slots,
          selectedSlotId: getPreferredLoadSlotId(next.slots),
          notice: next.notice ?? {
            tone: 'warning',
            title: 'Save Not Available',
            detail: 'That slot is empty or its local save data could not be read.'
          }
        });
        return;
      }

      const resolved = resolveRunEntry(
        state.accountProfile,
        state.selectedSlotId,
        loaded
      );

      if (resolved.kind === 'blocked') {
        dispatch({
          type: 'OPEN_LOAD_GAME',
          launcherSession: state.launcherSession,
          accountProfile: resolved.accountProfile,
          slots: resolved.slots,
          selectedSlotId: getPreferredLoadSlotId(resolved.slots),
          notice: resolved.notice
        });
        return;
      }

      enterGame(state.launcherSession, resolved.accountProfile, state.selectedSlotId, resolved.snapshot, resolved.campaignSessionControl, resolved.notice ?? {
        tone: 'accent',
        title: 'Save Loaded',
        detail: `Continuing ${resolved.snapshot.playerState.coreData.playerName} from ${getSaveSlotLabel(state.selectedSlotId)}.`
      });
    } catch (error) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildStorageNotice('load a local save', error)
      });
    }
  };

  const handleDeleteSave = (slotId: SaveSlotId) => {
    if (state.screen !== 'LOAD_GAME' && state.screen !== 'MAIN_MENU') {
      return;
    }

    try {
      const snapshot = loadSave(state.accountProfile.accountId, slotId);
      deleteSave(state.accountProfile.accountId, slotId);
      if (snapshot) {
        saveAccountProfile(
          markRunDeleted(state.accountProfile, {
            characterId: snapshot.playerState.playerId,
            slotId,
            recordedAt: new Date().toISOString()
          })
        );
      }
      const next = listSignedInSlotsWithFallback(
        state.launcherSession,
        'read launcher account data',
        state.accountProfile
      );

      if (state.screen === 'LOAD_GAME') {
        dispatch({
          type: 'OPEN_LOAD_GAME',
          launcherSession: state.launcherSession,
          accountProfile: next.notice ? state.accountProfile : next.accountProfile,
          slots: next.slots,
          selectedSlotId: getPreferredLoadSlotId(next.slots),
          notice: next.notice ?? {
            tone: 'success',
            title: 'Save Deleted',
            detail: `${getSaveSlotLabel(slotId)} was removed from local browser storage.`
          }
        });
      } else {
        dispatch({
          type: 'SHOW_MAIN_MENU',
          launcherSession: state.launcherSession,
          accountProfile: next.notice ? state.accountProfile : next.accountProfile,
          slots: next.slots,
          notice: next.notice ?? {
            tone: 'success',
            title: 'Save Deleted',
            detail: `${getSaveSlotLabel(slotId)} was removed from local browser storage.`
          }
        });
      }
    } catch (error) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildStorageNotice('delete a local save', error)
      });
    }
  };

  const handleGameDataSlot = (slotId: ManualSaveSlotId) => {
    if (state.screen !== 'MAIN_MENU') {
      return;
    }

    const next = listSignedInSlotsWithFallback(
      state.launcherSession,
      'read launcher account data',
      state.accountProfile
    );
    const selectedSlot = next.slots.find((slot) => slot.id === slotId);

    if (!selectedSlot?.hasSave) {
      openCharacterCreation(state.launcherSession, next.notice ? state.accountProfile : next.accountProfile, slotId);
      return;
    }

    try {
      const loaded = loadSaveWithAuthority(
        next.accountProfile.accountId,
        slotId
      );

      if (!loaded) {
        dispatch({
          type: 'SHOW_MAIN_MENU',
          launcherSession: state.launcherSession,
          accountProfile: next.notice ? state.accountProfile : next.accountProfile,
          slots: next.slots,
          notice: next.notice ?? {
            tone: 'warning',
            title: 'Save Not Available',
            detail: `${getSaveSlotLabel(slotId)} could not be loaded from local browser storage.`
          }
        });
        return;
      }

      const resolved = resolveRunEntry(
        next.accountProfile,
        slotId,
        loaded
      );

      if (resolved.kind === 'blocked') {
        dispatch({
          type: 'SHOW_MAIN_MENU',
          launcherSession: state.launcherSession,
          accountProfile: resolved.accountProfile,
          slots: resolved.slots,
          notice: resolved.notice
        });
        return;
      }

      enterGame(state.launcherSession, resolved.accountProfile, slotId, resolved.snapshot, resolved.campaignSessionControl, resolved.notice ?? {
        tone: 'accent',
        title: 'Save Loaded',
        detail: `Continuing ${resolved.snapshot.playerState.coreData.playerName} from ${getSaveSlotLabel(slotId)}.`
      });
    } catch (error) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildStorageNotice('load a local save', error)
      });
    }
  };

  const handleResetAccount = async (options: {
    accountId: string;
    password: string;
  }): Promise<LauncherAccountResetResult> => {
    if (state.screen !== 'SETTINGS') {
      return {
        ok: false,
        message: 'Account reset is only available from Settings.'
      };
    }

    try {
      const result = await resetLocalAccount(options);

      if (!result.ok) {
        if (result.message === MALFORMED_AUTH_NOTICE) {
          showAccountAccess(buildAuthNotice('Sign-In Reset', result.message));
        } else {
          dispatch({
            type: 'SET_NOTICE',
            notice: buildAuthNotice('Could Not Reset Account', result.message)
          });
        }

        return result;
      }

      dispatch({
        type: 'OPEN_SETTINGS',
        launcherSession: state.launcherSession,
        accountProfile: result.accountProfile,
        slots: listSaves(result.accountProfile.accountId),
        notice: {
          tone: 'success',
          title: 'Account Reset',
          detail: 'Character data, Prestige, achievements, and local saves were reset for this account.'
        }
      });

      return result;
    } catch (error) {
      const notice = buildStorageNotice('reset the local account', error);
      dispatch({ type: 'SET_NOTICE', notice });
      return {
        ok: false,
        message: notice.detail
      };
    }
  };

  const handleSaveGame = () => {
    if (state.screen !== 'IN_GAME') {
      return;
    }
    if (hasPendingNormalDefeat(state.snapshot)) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildRecoveryPendingNotice()
      });
      return;
    }

    let verifiedPublication: VerifiedCampaignPublication | null = null;
    let publishedSave: PublishedCampaignSave | null = null;
    let publicationFingerprint = '';
    let consumerPlans: CampaignPublicationConsumerPlan[] = [];

    try {
      const prepared = prepareCharacterAchievementProgress(
        state.snapshot
      );
      consumerPlans = buildAccountPublicationConsumerPlans(
        prepared.snapshot,
        state.activeSlotId
      );
      publicationFingerprint =
        consumerPlans[0]?.payloadFingerprint ?? '';
      const published = publishSave(
        state.accountProfile.accountId,
        state.activeSlotId,
        prepared.snapshot,
        buildSaveMetadata(state.activeSlotId, prepared.snapshot),
        {
          sessionControl: state.campaignSessionControl,
          consumerPlans
        }
      );
      publishedSave = published;
      verifiedPublication = published.publication;
      const projected = published.publication
        ? applyVerifiedPublicationToAccount(
            state.accountProfile,
            published.snapshot,
            published.publication,
            { slotId: state.activeSlotId }
          )
        : {
            accountProfile: state.accountProfile,
            snapshot: published.snapshot
          };
      if (published.publication) {
        completeCampaignPublicationConsumers(
          state.accountProfile.accountId,
          published.publication.publicationId,
          consumerPlans.map((plan) => plan.kind)
        );
      }

      const next = listSignedInSlotsWithFallback(
        state.launcherSession,
        'read launcher account data',
        projected.accountProfile
      );
      dispatch({
        type: 'COMPLETE_IN_GAME_SAVE',
        launcherSession: state.launcherSession,
        accountProfile: next.notice ? projected.accountProfile : next.accountProfile,
        slots: next.slots,
        activeSlotId: state.activeSlotId,
        snapshot: projected.snapshot,
        campaignSessionControl: published.sessionControl,
        notice: next.notice ?? buildSaveStatusNotice(published.slot)
      });
    } catch (error) {
      if (verifiedPublication) {
        try {
          const pending = recordCampaignPublicationConsumer(
            loadAccountProfile(state.accountProfile.accountId),
            verifiedPublication,
            'account_achievements',
            publicationFingerprint,
            {
              status: 'pending',
              error:
                error instanceof Error
                  ? error.message
                  : String(error)
            }
          );
          saveAccountProfile(pending);
        } catch {
          // The verified gameplay publication remains authoritative.
        }
      }
      if (publishedSave) {
        const next = listSignedInSlotsWithFallback(
          state.launcherSession,
          'repair published campaign account data',
          state.accountProfile
        );
        dispatch({
          type: 'COMPLETE_IN_GAME_SAVE',
          launcherSession: state.launcherSession,
          accountProfile: next.accountProfile,
          slots: next.slots,
          activeSlotId: state.activeSlotId,
          snapshot: publishedSave.snapshot,
          campaignSessionControl: publishedSave.sessionControl,
          notice: {
            tone: 'warning',
            title: 'Gameplay Saved; Account Repair Pending',
            detail:
              'The campaign publication is authoritative. Account projections will be retried from durable publication evidence.'
          }
        });
      } else {
        dispatch({
          type: 'SET_NOTICE',
          notice: buildStorageNotice('save the current game', error)
        });
      }
    }
  };

  const handleQuickSaveGame = () => {
    if (state.screen !== 'IN_GAME') {
      return;
    }
    if (hasPendingNormalDefeat(state.snapshot)) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildRecoveryPendingNotice()
      });
      return;
    }

    let verifiedPublication: VerifiedCampaignPublication | null = null;
    let publishedSave: PublishedCampaignSave | null = null;
    let publicationFingerprint = '';
    let consumerPlans: CampaignPublicationConsumerPlan[] = [];

    try {
      const prepared = prepareCharacterAchievementProgress(
        state.snapshot
      );
      consumerPlans = buildAccountPublicationConsumerPlans(
        prepared.snapshot,
        'quick-save'
      );
      publicationFingerprint =
        consumerPlans[0]?.payloadFingerprint ?? '';
      const published = publishSave(
        state.accountProfile.accountId,
        'quick-save',
        prepared.snapshot,
        buildSaveMetadata('quick-save', prepared.snapshot),
        {
          sessionControl: state.campaignSessionControl,
          consumerPlans
        }
      );
      publishedSave = published;
      verifiedPublication = published.publication;
      const projected = published.publication
        ? applyVerifiedPublicationToAccount(
            state.accountProfile,
            published.snapshot,
            published.publication,
            { slotId: 'quick-save' }
          )
        : {
            accountProfile: state.accountProfile,
            snapshot: published.snapshot
          };
      if (published.publication) {
        completeCampaignPublicationConsumers(
          state.accountProfile.accountId,
          published.publication.publicationId,
          consumerPlans.map((plan) => plan.kind)
        );
      }
      const next = listSignedInSlotsWithFallback(
        state.launcherSession,
        'read launcher account data',
        projected.accountProfile
      );
      dispatch({
        type: 'COMPLETE_IN_GAME_SAVE',
        launcherSession: state.launcherSession,
        accountProfile: next.notice ? projected.accountProfile : next.accountProfile,
        slots: next.slots,
        activeSlotId: state.activeSlotId,
        snapshot: projected.snapshot,
        campaignSessionControl: published.sessionControl,
        notice: next.notice ?? buildSaveStatusNotice(published.slot)
      });
    } catch (error) {
      if (verifiedPublication) {
        try {
          const pending = recordCampaignPublicationConsumer(
            loadAccountProfile(state.accountProfile.accountId),
            verifiedPublication,
            'account_achievements',
            publicationFingerprint,
            {
              status: 'pending',
              error:
                error instanceof Error
                  ? error.message
                  : String(error)
            }
          );
          saveAccountProfile(pending);
        } catch {
          // The verified gameplay publication remains authoritative.
        }
      }
      if (publishedSave) {
        const next = listSignedInSlotsWithFallback(
          state.launcherSession,
          'repair published campaign account data',
          state.accountProfile
        );
        dispatch({
          type: 'COMPLETE_IN_GAME_SAVE',
          launcherSession: state.launcherSession,
          accountProfile: next.accountProfile,
          slots: next.slots,
          activeSlotId: state.activeSlotId,
          snapshot: publishedSave.snapshot,
          campaignSessionControl: publishedSave.sessionControl,
          notice: {
            tone: 'warning',
            title: 'Gameplay Saved; Account Repair Pending',
            detail:
              'The campaign publication is authoritative. Account projections will be retried from durable publication evidence.'
          }
        });
      } else {
        dispatch({
          type: 'SET_NOTICE',
          notice: buildStorageNotice('quick-save the current game', error)
        });
      }
    }
  };

  const handleRetireCharacter = () => {
    if (state.screen !== 'IN_GAME') {
      return;
    }
    if (hasPendingNormalDefeat(state.snapshot)) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildRecoveryPendingNotice()
      });
      return;
    }

    if (typeof window !== 'undefined') {
      const confirmed = window.confirm(
        `Retire ${state.snapshot.playerState.coreData.playerName}? This will archive the run, free all active save slots for this character, and return to the main menu.`
      );

      if (!confirmed) {
        return;
      }
    }

    let retirementPublication: VerifiedCampaignPublication | null =
      null;
    let retirementFingerprint = '';
    let retirementConsumerPlans: CampaignPublicationConsumerPlan[] = [];

    try {
      const prepared = prepareCharacterAchievementProgress(
        state.snapshot
      );
      retirementFingerprint = JSON.stringify({
        archiveReason: 'retired',
        capturedAtTick: prepared.snapshot.capturedAtTick
      });
      retirementConsumerPlans = [
        ...buildAccountPublicationConsumerPlans(
          prepared.snapshot,
          state.activeSlotId
        ),
        {
          kind: 'retirement_settlement',
          payloadFingerprint: retirementFingerprint
        },
        {
          kind: 'estate',
          payloadFingerprint: retirementFingerprint
        }
      ];
      const published = publishSave(
        state.accountProfile.accountId,
        state.activeSlotId,
        prepared.snapshot,
        buildSaveMetadata(
          state.activeSlotId,
          prepared.snapshot
        ),
        {
          sessionControl: state.campaignSessionControl,
          terminal: true,
          consumerPlans: retirementConsumerPlans
        }
      );
      if (!published.publication) {
        throw new Error(
          'Retirement did not create a verified terminal publication.'
        );
      }
      retirementPublication = published.publication;
      const projected = applyVerifiedPublicationToAccount(
        state.accountProfile,
        published.snapshot,
        published.publication,
        { slotId: state.activeSlotId }
      );
      const archived = archiveActiveRun({
        accountId: state.accountProfile.accountId,
        accountProfile: projected.accountProfile,
        snapshot: projected.snapshot,
        archiveReason: 'retired',
        fallbackSlotId: state.activeSlotId,
        verifiedTerminalPublication: published.publication,
        persistAccountProfile: false,
        deferSlotDeletion: true
      });
      let archivedWithReceipts =
        recordCampaignPublicationConsumer(
          archived.accountProfile,
          published.publication,
          'retirement_settlement',
          retirementFingerprint,
          { status: 'applied' }
        );
      archivedWithReceipts =
        recordCampaignPublicationConsumer(
          archivedWithReceipts,
          published.publication,
          'estate',
          retirementFingerprint,
          { status: 'applied' }
        );
      const savedArchivedProfile = saveAccountProfile(
        archivedWithReceipts
      );
      deleteCampaignSaveAddresses(
        state.accountProfile.accountId,
        published.publication.campaignId
      );
      completeCampaignPublicationConsumers(
        state.accountProfile.accountId,
        published.publication.publicationId,
        retirementConsumerPlans.map((plan) => plan.kind)
      );

      dispatch({
        type: 'SHOW_MAIN_MENU',
        launcherSession: state.launcherSession,
        accountProfile: savedArchivedProfile,
        slots: listSaves(state.accountProfile.accountId),
        notice: buildArchivedRunNotice(
          archived.snapshot,
          'retired',
          archived.legacyGranted
        )
      });
    } catch (error) {
      if (retirementPublication) {
        try {
          const pending = recordCampaignPublicationConsumer(
            loadAccountProfile(state.accountProfile.accountId),
            retirementPublication,
            'retirement_settlement',
            retirementFingerprint,
            {
              status: 'pending',
              error:
                error instanceof Error
                  ? error.message
                  : String(error)
            }
          );
          saveAccountProfile(pending);
        } catch {
          // Terminal campaign truth remains published for repair.
        }
      }
      if (retirementPublication) {
        const next = listSignedInSlotsWithFallback(
          state.launcherSession,
          'repair the published retirement',
          state.accountProfile
        );
        dispatch({
          type: 'SHOW_MAIN_MENU',
          launcherSession: state.launcherSession,
          accountProfile: next.accountProfile,
          slots: next.slots,
          notice: {
            tone: 'warning',
            title: 'Retirement Published; Account Repair Pending',
            detail:
              'The campaign is closed and cannot continue. Retirement account projections will be retried from durable publication evidence.'
          }
        });
      } else {
        dispatch({
          type: 'SET_NOTICE',
          notice: buildStorageNotice(
            'retire the current character',
            error
          )
        });
      }
    }
  };

  const handleReturnToMainMenu = () => {
    if (state.screen !== 'IN_GAME') {
      return;
    }

    if (state.hasUnsavedChanges && typeof window !== 'undefined') {
      const confirmed = window.confirm(
        'Return to the main menu and discard unsaved in-game changes? Use Save or Quick Save first to keep them.'
      );

      if (!confirmed) {
        return;
      }
    }

    const next = listSignedInSlotsWithFallback(
      state.launcherSession,
      'read launcher account data',
      state.accountProfile
    );
    const activeSlot = next.slots.find((slot) => slot.id === state.activeSlotId) ?? null;

    dispatch({
      type: 'SHOW_MAIN_MENU',
      launcherSession: state.launcherSession,
      accountProfile: next.notice ? state.accountProfile : next.accountProfile,
      slots: next.slots,
      notice: next.notice ??
        (state.hasUnsavedChanges
          ? {
              tone: 'warning',
              title: 'Returned Without Saving',
              detail: 'Unsaved in-memory changes were discarded when the session returned to the main menu.'
            }
          : activeSlot?.hasSave
            ? buildSaveStatusNotice(activeSlot)
            : {
                tone: 'accent',
                title: 'Returned To Main Menu',
                detail: 'The current session was left safely and the main menu is ready.'
              })
    });
  };

  const handlePurchaseLegacyUnlock = (unlockId: string) => {
    if (state.screen !== 'MAIN_MENU') {
      return;
    }

    const purchased = purchaseLegacyUnlock(state.accountProfile, unlockId);

    if (!purchased.ok) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildLegacyPurchaseFailureNotice(purchased.error)
      });
      return;
    }

    let savedProfile: ReturnType<typeof saveAccountProfile>;

    try {
      savedProfile = saveAccountProfile(purchased.profile);
    } catch (error) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildStorageNotice('purchase a Legacy unlock', error)
      });
      return;
    }

    let slots = state.slots;
    let refreshNotice: GameShellNotice | null = null;

    try {
      slots = listSaves(savedProfile.accountId);
    } catch (error) {
      refreshNotice = buildStorageNotice('refresh launcher saves', error);
    }

    setLauncherSection('legacy');
    dispatch({
      type: 'SHOW_MAIN_MENU',
      launcherSession: state.launcherSession,
      accountProfile: savedProfile,
      slots,
      notice: refreshNotice ?? {
        tone: 'success',
        title: 'Legacy Purchased',
        detail: purchased.transaction.summary
      }
    });
  };

  const handleSelectLegacyPreparation = (unlockId: string) => {
    if (state.screen !== 'MAIN_MENU') {
      return;
    }

    const selected = selectLegacyPreparation(state.accountProfile, unlockId);

    if (!selected.ok) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildLegacyPreparationFailureNotice(selected.error)
      });
      return;
    }

    let savedProfile: ReturnType<typeof saveAccountProfile>;

    try {
      savedProfile = saveAccountProfile(selected.profile);
    } catch (error) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildStorageNotice('select a Legacy preparation', error)
      });
      return;
    }

    let slots = state.slots;
    let refreshNotice: GameShellNotice | null = null;

    try {
      slots = listSaves(savedProfile.accountId);
    } catch (error) {
      refreshNotice = buildStorageNotice('refresh launcher saves', error);
    }

    setLauncherSection('legacy');
    dispatch({
      type: 'SHOW_MAIN_MENU',
      launcherSession: state.launcherSession,
      accountProfile: savedProfile,
      slots,
      notice: refreshNotice ?? {
        tone: 'success',
        title: 'Preparation Selected',
        detail: 'That preparation is set aside for the next heir.'
      }
    });
  };

  const handleSetLegacyPreparationChoice = (unlockId: string, choiceId: string) => {
    if (state.screen !== 'MAIN_MENU') {
      return;
    }

    const priorSelection = resolveLegacyPreparationSelection(state.accountProfile);
    const priorChoiceId = priorSelection.selectedChoicePayloads[unlockId] ?? null;
    const selected = setLegacyPreparationChoice(state.accountProfile, unlockId, choiceId);

    if (!selected.ok) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildLegacyPreparationFailureNotice(selected.error)
      });
      return;
    }

    let savedProfile: ReturnType<typeof saveAccountProfile>;

    try {
      savedProfile = saveAccountProfile(selected.profile);
    } catch (error) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildStorageNotice('select a Legacy preparation choice', error)
      });
      return;
    }

    let slots = state.slots;
    let refreshNotice: GameShellNotice | null = null;

    try {
      slots = listSaves(savedProfile.accountId);
    } catch (error) {
      refreshNotice = buildStorageNotice('refresh launcher saves', error);
    }

    const choiceLabel =
      getLegacyPreparationChoiceLabel(unlockId, choiceId) ?? choiceId;
    const updatedExistingChoice = priorChoiceId !== null && priorChoiceId !== choiceId;

    setLauncherSection('legacy');
    dispatch({
      type: 'SHOW_MAIN_MENU',
      launcherSession: state.launcherSession,
      accountProfile: savedProfile,
      slots,
      notice: refreshNotice ?? {
        tone: 'success',
        title: updatedExistingChoice ? 'Preparation Updated' : 'Preparation Selected',
        detail: `That preparation now favors ${choiceLabel} for the next heir.`
      }
    });
  };

  const handleRemoveLegacyPreparation = (unlockId: string) => {
    if (state.screen !== 'MAIN_MENU') {
      return;
    }

    const removed = removeLegacyPreparation(state.accountProfile, unlockId);
    let savedProfile: ReturnType<typeof saveAccountProfile>;

    try {
      savedProfile = saveAccountProfile(removed.profile);
    } catch (error) {
      dispatch({
        type: 'SET_NOTICE',
        notice: buildStorageNotice('remove a Legacy preparation', error)
      });
      return;
    }

    let slots = state.slots;
    let refreshNotice: GameShellNotice | null = null;

    try {
      slots = listSaves(savedProfile.accountId);
    } catch (error) {
      refreshNotice = buildStorageNotice('refresh launcher saves', error);
    }

    setLauncherSection('legacy');
    dispatch({
      type: 'SHOW_MAIN_MENU',
      launcherSession: state.launcherSession,
      accountProfile: savedProfile,
      slots,
      notice: refreshNotice ?? {
        tone: 'accent',
        title: 'Preparation Removed',
        detail: 'That preparation is no longer set aside for the next heir.'
      }
    });
  };

  const handleExit = () => {
    dispatch({
      type: 'SET_NOTICE',
      notice: {
        tone: 'warning',
        title: 'Exit Requested',
        detail:
          'Browsers often block scripted tab closes. If this tab remains open, close it manually from your browser.'
      }
    });

    if (typeof window !== 'undefined') {
      try {
        window.close();
      } catch {
        // Browser-safe fallback is the visible notice above.
      }
    }
  };

  let content = null;

  if (state.screen === 'ACCOUNT_ACCESS') {
    content = (
      <LocalAccountAccessScreen
        mode={state.accessMode}
        accounts={state.accounts}
        notice={state.notice}
        onDismissNotice={dismissNotice}
        onSignIn={handleSignIn}
        onDeleteAccount={handleDeleteAccount}
        onCreateAccount={handleCreateAccount}
        themeMode={themeMode}
        onToggleThemeMode={toggleThemeMode}
      />
    );
  } else if (state.screen === 'MAIN_MENU') {
    content = (
      <MainMenuScreen
        accountProfile={state.accountProfile}
        slots={state.slots}
        notice={state.notice}
        onDismissNotice={dismissNotice}
        onActivateSlot={handleGameDataSlot}
        onDeleteSlot={handleDeleteSave}
        onContinue={continueLatestGame}
        onOpenSettings={() => openSettings(state.launcherSession, state.accountProfile)}
        activeSection={launcherSection}
        onActiveSectionChange={setLauncherSection}
        onPurchaseLegacyUnlock={handlePurchaseLegacyUnlock}
        onSelectLegacyPreparation={handleSelectLegacyPreparation}
        onSetLegacyPreparationChoice={handleSetLegacyPreparationChoice}
        onRemoveLegacyPreparation={handleRemoveLegacyPreparation}
        onLogout={handleLogout}
        onExit={handleExit}
        clockLabel={clockLabel}
        clockTitle={clockTitle}
      />
    );
  } else if (state.screen === 'CHARACTER_CREATION') {
    content = (
      <CharacterCreationScreen
        form={state.form}
        accountProfile={state.accountProfile}
        appliedLegacyPreparationIds={
          resolveLegacyPreparationSelection(state.accountProfile).selectedUnlockIds
        }
        appliedLegacyPreparationChoices={
          resolveLegacyPreparationSelection(state.accountProfile).selectedChoicePayloads
        }
        eligibleHeirSources={resolveEligibleHeirSources(state.accountProfile)}
        slots={state.slots}
        notice={state.notice}
        pendingOverwriteSlotId={state.pendingOverwriteSlotId}
        onDismissNotice={dismissNotice}
        onReturnToMainMenu={() => showSignedInMainMenu(state.launcherSession, state.accountProfile)}
        onChange={(form) => dispatch({ type: 'UPDATE_CHARACTER_CREATION_FORM', form })}
        onCreateGame={(options) => attemptCreateGame(false, options)}
        onConfirmOverwrite={(options) => attemptCreateGame(true, options)}
        onCancelOverwrite={() => dispatch({ type: 'SET_CHARACTER_OVERWRITE', slotId: null })}
        themeMode={themeMode}
        onToggleThemeMode={toggleThemeMode}
      />
    );
  } else if (state.screen === 'LOAD_GAME') {
    content = (
      <LoadGameScreen
        slots={state.slots}
        notice={state.notice}
        selectedSlotId={state.selectedSlotId}
        onDismissNotice={dismissNotice}
        onBack={() => showSignedInMainMenu(state.launcherSession, state.accountProfile)}
        onSelectSlot={(slotId) => dispatch({ type: 'SELECT_LOAD_SLOT', slotId })}
        onLoadSelected={loadSelectedGame}
        onDeleteSlot={handleDeleteSave}
      />
    );
  } else if (state.screen === 'SETTINGS') {
    content = (
      <SettingsScreen
        accountProfile={state.accountProfile}
        slots={state.slots}
        notice={state.notice}
        onDismissNotice={dismissNotice}
        onOpenLauncherSection={(section) =>
          showSignedInMainMenu(state.launcherSession, state.accountProfile, null, section)
        }
        onResetAccount={handleResetAccount}
        onDeleteAccount={handleDeleteAccount}
        onContinue={continueLatestGame}
        onExit={handleExit}
        onLogout={handleLogout}
        themeMode={themeMode}
        themePreference={themePreference}
        onThemePreferenceChange={setThemePreference}
        timeZone={timeSettings.timeZone}
        onTimeZoneChange={updateTimeZone}
        hourFormat={timeSettings.hourFormat}
        onHourFormatChange={updateHourFormat}
        clockLabel={clockLabel}
        clockTitle={clockTitle}
        clockNow={clockNow}
      />
    );
  } else if (state.screen === 'SELECTED_WORLD') {
    // EpochApp owns selected World entry.
    content = null;
  } else {
    content = (
      <InGameShell
        accountProfile={state.accountProfile}
        snapshot={state.snapshot}
        campaignSessionControl={state.campaignSessionControl}
        slots={state.slots}
        activeSlotId={state.activeSlotId}
        hasUnsavedChanges={state.hasUnsavedChanges}
        notice={state.notice}
        onDismissNotice={dismissNotice}
        onSnapshotChange={(
          snapshot,
          campaignSessionControl
        ) => {
          try {
            dispatch({
              type: 'UPDATE_IN_GAME_SNAPSHOT',
              launcherSession: state.launcherSession,
              accountProfile: state.accountProfile,
              slots: state.slots,
              snapshot,
              campaignSessionControl
            });
          } catch (error) {
            dispatch({
              type: 'SET_NOTICE',
              notice: buildStorageNotice('update the current run', error)
            });
          }
        }}
        onSave={handleSaveGame}
        onQuickSave={handleQuickSaveGame}
        onRetireCharacter={handleRetireCharacter}
        onReturnToMainMenu={handleReturnToMainMenu}
      />
    );
  }

  return (
    <div data-theme={themeMode} className="min-h-screen">
      {content}
    </div>
  );
}

// The legacy caller is retained only as a reference until the G10 storage audit.
// The selected application path is the awaited clean-epoch caller.
export default function App() {
  if (primaryHostedEntry() === 'blocked') return <main>Unsupported hosted World address.</main>;
  return <EpochApp developmentNativeV3 />;
}

import { useEffect, useRef } from 'react';
import { Card } from '../../components/ui/Card.js';
import type { SelectedWorld, WorldFounderRoster } from '../worldPresentationState.js';
import { AppShell } from './AppShell.js';

type Props = {
  world: SelectedWorld;
  busy: boolean;
  themeMode: 'dark' | 'light';
  onToggleTheme: () => void;
  onBack: () => void;
  onSignOut: () => void;
  onCreateCharacter: () => void;
  roster: WorldFounderRoster;
  selectedCharacterId: string | null;
  onSelectCharacter: (characterId: string) => void;
  onContinue: (characterId: string) => void;
  onRecover: (attemptId: string) => void;
  onDiscard: (attemptId: string) => void;
  onRefresh: () => void;
};

const buttonClass = 'launcher-control min-h-11 px-3 py-2 text-sm disabled:opacity-60';

export function WorldCharactersScreen({ world, busy, themeMode, onToggleTheme, onBack, onSignOut,
  onCreateCharacter, roster, selectedCharacterId, onSelectCharacter, onContinue, onRecover, onDiscard, onRefresh }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <AppShell brand={<img src="/branding/lineage-reforged-logo-dark-no-icon-framed.png"
    alt="Lineage: Reforged" className="h-12 w-auto max-w-[12rem] object-contain" />}
    subBar={<nav aria-label="Selected World navigation" className="flex flex-wrap gap-2">
      <button type="button" className={buttonClass} disabled={busy} onClick={onBack}>Back to World Library</button>
      <button type="button" className={buttonClass} disabled={busy} onClick={onSignOut}>Sign Out</button>
      <button type="button" className={buttonClass} onClick={onToggleTheme}>
        {themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      </button>
    </nav>}>
    <div className="mx-auto w-full max-w-4xl space-y-4" aria-busy={busy}>
      <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold">World Characters</h1>
      <section aria-label="Selected World">
        <h2 className="break-words text-xl font-semibold">{world.displayName}</h2>
        <p className="break-all text-sm">{world.worldInstanceId}</p>
      </section>
      {roster.status === 'loading' && <p role="status">Checking this World’s characters…</p>}
      {roster.status === 'empty' && <Card title="No characters in this World">
        <button type="button" className={buttonClass} disabled={busy} onClick={onCreateCharacter}>Create Character</button>
      </Card>}
      {roster.status === 'pending' && <Card title="Founder creation pending">
        <p>{roster.characterName}</p>
        <p>{roster.accountRevisionChanged
          ? 'The account changed. Finish creation to verify the retained draft against the current account.'
          : 'This draft was kept. Finish creation or discard it to start again.'}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={buttonClass} disabled={busy}
            onClick={() => onRecover(roster.attemptId)}>Finish Creation</button>
          <button type="button" className={buttonClass} disabled={busy}
            onClick={() => onDiscard(roster.attemptId)}>Discard Draft</button>
        </div>
      </Card>}
      {roster.status === 'ready' && <Card title="Characters">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={buttonClass} disabled={busy}
            aria-pressed={selectedCharacterId === roster.characterId}
            onClick={() => onSelectCharacter(roster.characterId)}>{roster.characterName}</button>
          <span>{roster.location}</span>
          <span>Tick {roster.tick}</span>
          {roster.soundings && <span>Soundings · {roster.soundings}</span>}
          <button type="button" className={buttonClass} disabled={busy || selectedCharacterId !== roster.characterId}
            onClick={() => onContinue(roster.characterId)}>Continue</button>
        </div>
      </Card>}
      {(roster.status === 'blocked' || roster.status === 'incompatible' || roster.status === 'stale') &&
        <Card title={roster.status === 'incompatible' ? 'World format unavailable' : 'World characters unavailable'}>
          <p role="alert">{roster.message}</p>
          <button type="button" className={buttonClass} disabled={busy} onClick={onRefresh}>Retry roster</button>
        </Card>}
    </div>
  </AppShell>;
}

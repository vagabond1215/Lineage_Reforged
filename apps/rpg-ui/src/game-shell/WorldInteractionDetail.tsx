import type { ReactNode, Ref } from 'react';

type WorldInteractionDetailProps = {
  label: string;
  title: string | null;
  presentation: 'office' | 'scene' | 'outcome';
  headingRef?: Ref<HTMLHeadingElement>;
  summary?: string;
  objectives?: readonly string[];
  terms?: string;
  status?: string;
  outcome?: ReactNode;
  actions?: ReactNode;
  back?: ReactNode;
};

/** Renders only the confirmed information and concrete controls supplied by the scene. */
export function WorldInteractionDetail({
  label, title, presentation, headingRef, summary, objectives, terms, status, outcome, actions, back,
}: WorldInteractionDetailProps) {
  const inline = presentation === 'office';
  const Container = presentation === 'outcome' ? 'article' : 'section';
  const Heading = inline ? 'h4' : 'h3';

  return <Container aria-label={label} className={inline
    ? 'space-y-2 border-t border-[color:var(--color-border-soft)] pt-2'
    : 'space-y-2 rounded border border-[color:var(--color-border-soft)] p-3'}>
    <Heading ref={headingRef} tabIndex={headingRef ? -1 : undefined} className="font-semibold">{title}</Heading>
    {summary && <p>{summary}</p>}
    {!!objectives?.length && <ol className="list-decimal space-y-1 pl-5">
      {objectives.map((objective, index) => <li key={index}>{objective}</li>)}
    </ol>}
    {terms && <p>{terms}</p>}
    {status && <p>{status}</p>}
    {outcome}
    {(actions || back) && <div className="flex flex-wrap gap-2">{actions}{back}</div>}
  </Container>;
}

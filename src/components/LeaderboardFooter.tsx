import { launchGame } from '../game/launch';
import { boardStore, useLeaderboards } from '../leaderboard/service';
import { formatKST, type BoardKind } from '../leaderboard/protocol';

type FooterKind = 'weekly' | 'monthly' | 'completion';
const TITLES: Record<FooterKind, string> = { weekly: 'WEEKLY BEST', monthly: 'MONTHLY BEST', completion: 'ALL CLEAR BEST' };

export default function LeaderboardFooter({ kind }: { kind: FooterKind }) {
  const state = useLeaderboards();
  const key: BoardKind = kind === 'completion' ? 'glass' : kind;
  const entries = state.data?.[key].entries ?? [];
  if (!entries.length && state.status !== 'error') return null;

  return (
    <section className="wf-footer leaderboard-footer" aria-label={`${TITLES[kind]} — Leaderboard`} data-breakable>
      <button type="button" className="leaderboard-label" onClick={launchGame} title="Start SMASH"><strong>{TITLES[kind]}</strong></button>
      {state.status === 'error' ? <span className="leaderboard-state" role="status">Unable to load scores. <button onClick={() => void boardStore.load(true).catch(() => {})}>Try again</button></span>
        : <div className="leaderboard-window" tabIndex={0} aria-label="Leaderboard · times in KST">
          <div className="wf-ticker-track leaderboard-track">
            {[0, 1].map(copy => <ol className="leaderboard-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
              {entries.map((entry, index) => <li className="wf-ticker-item leaderboard-entry" key={`${index}-${entry.completedAt}`}>
                <span className={`leaderboard-rank${index === 0 ? ' is-first' : ''}`}>#{String(index + 1).padStart(2, '0')}</span>
                <span className="wf-ticker-name">{entry.nickname}</span>
                <span className="leaderboard-score">{entry.score.toLocaleString('en-US')} <small>PTS</small></span>
                <time dateTime={entry.completedAt}>{formatKST(entry.completedAt)} KST</time>
                <span className="wf-ticker-sep" aria-hidden="true">◆</span>
              </li>)}
            </ol>)}
          </div>
        </div>}
    </section>
  );
}

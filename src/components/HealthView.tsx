'use client';

import { useNow } from '@/lib/clock';
import Footer from './Footer';
import Nav from './Nav';
import s from './health.module.css';
import shell from './shell.module.css';
import type { ErrorRow } from '@/lib/health/sources';
import { ago, type Level, type Row } from '@/lib/health/summary';

export type HealthData = { rows: Row[]; errors: ErrorRow[] | null; fetchedAt: number };

function levelClass(level: Level): string {
  return level === 'warn' || level === 'fail' ? s.levelAlert : s.levelOk;
}

function cellWordClass(level: Level): string | undefined {
  if (level === 'warn' || level === 'fail') return s.levelAlert;
  if (level === 'unknown') return s.levelOk;
  return undefined;
}

export default function HealthView({ data, onRefresh, onSignOut }: { data: HealthData; onRefresh: () => void; onSignOut: () => void }) {
  const now = useNow();
  const attention = data.rows.filter((r) => r.level === 'fail' || r.level === 'warn');

  return (
    <div className={shell.wrap}>
      <Nav
        current="health"
        right={
          <>
            <span>updated {ago(new Date(data.fetchedAt).toISOString(), now)}</span>
            <button type="button" onClick={onRefresh}>refresh</button>
            <button type="button" onClick={onSignOut}>sign out</button>
          </>
        }
      />
      <main>
        <p className={`${s.summary} ${attention.length > 0 ? s.summaryAlert : ''}`}>
          {attention.length === 0
            ? `${data.rows.length} apps ok`
            : `${attention.length} need a look: ${attention.map((r) => r.app).join(', ')}`}
        </p>

        <h2 className={s.h}>Apps</h2>
        <div className={s.list}>
          {data.rows.map((r) => {
            const ciAgo = ago(r.ci.at, now);
            const deployAgo = ago(r.deploy.at, now);
            return (
              <div key={r.app} className={s.appRow}>
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noopener" className={`${s.app} ${s.appLink}`}>{r.app}</a>
                ) : (
                  <span className={s.app}>{r.app}</span>
                )}
                <span className={levelClass(r.level)}>{r.level}</span>
                <div className={s.cell}>
                  <span className={s.cellLabel}>CI</span>{' '}
                  <span className={cellWordClass(r.ci.level)}>{r.ci.word}</span>
                  {ciAgo && <span className={`${s.ago} num`}> {ciAgo}</span>}
                </div>
                <div className={s.cell}>
                  <span className={s.cellLabel}>deploy</span>{' '}
                  <span className={cellWordClass(r.deploy.level)}>{r.deploy.word}</span>
                  {deployAgo && <span className={`${s.ago} num`}> {deployAgo}</span>}
                </div>
                <div className={s.cell}>
                  <span className={s.cellLabel}>live</span>{' '}
                  <span className={cellWordClass(r.live.level)}>{r.live.word}</span>
                  {r.live.failed.length > 0 && <div className={s.failed}>{r.live.failed.join(', ')}</div>}
                </div>
              </div>
            );
          })}
        </div>

        <h2 className={s.h}>Errors (7 days)</h2>
        {data.errors === null ? (
          <p className={s.empty}>Could not read errors.</p>
        ) : data.errors.length === 0 ? (
          <p className={s.empty}>No errors in 7 days.</p>
        ) : (
          <div className={s.list}>
            {data.errors.map((e) => (
              <div key={`${e.app}\0${e.path}\0${e.message}\0${e.last}`} className={s.errRow}>
                <span className={s.errApp}>{e.app}</span>
                <span className={s.errMsg} title={e.message}>{e.message}</span>
                {e.path && <span className={s.errPath} title={e.path}>{e.path}</span>}
                {e.count > 1 && <span className={`${s.errCount} num`}>x{e.count}</span>}
                <span className={`${s.errAgo} num`}>{ago(new Date(e.last).toISOString(), now)}</span>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

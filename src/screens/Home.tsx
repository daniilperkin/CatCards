import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { DeckForm } from '../components/DeckForm';
import { Button, CatMascot, Header, Icon, IconButton, ProgressBar } from '../components/ui';
import { createDeck, db } from '../lib/db';
import { useI18n } from '../lib/i18n';
import { href, navigate } from '../lib/router';
import { deckStats } from '../lib/stats';
import { useTheme } from '../lib/theme';
import { useNow } from '../lib/useNow';

export function Home() {
  const { t } = useI18n();
  const { theme } = useTheme();
  const now = useNow();
  const decks = useLiveQuery(() => db.decks.orderBy('createdAt').toArray(), []);
  const cards = useLiveQuery(() => db.cards.toArray(), []);
  const [creating, setCreating] = useState(false);

  const deckEntries = (decks ?? []).map((d) => ({
    deck: d,
    stats: deckStats(cards?.filter((c) => c.deckId === d.id) ?? [], now),
  }));
  const totalDue = cards ? deckStats(cards, now).due : 0;
  const dueDecksCount = deckEntries.filter((e) => e.stats.due > 0).length;
  const isPink = theme === 'pink';

  return (
    <>
      <Header
        title={t.appName}
        right={
          <a
            href={href({ name: 'settings' })}
            aria-label={t.settings}
            className="inline-flex size-11 items-center justify-center rounded-full bg-surface-low text-on-surface transition-transform duration-150 ease-out hover:bg-surface-high active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Icon.Settings className="size-5.5" />
          </a>
        }
      />
      <main className="safe-bottom flex flex-1 flex-col gap-6 px-4 pt-4 pb-24">
        {/* Hero Due Banner */}
        <section aria-label={t.dueToday}>
          {totalDue > 0 ? (
            <div
              className={`flex flex-col gap-4 rounded-card p-4 ${
                isPink
                  ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                  : 'border border-outline-variant bg-surface-card text-on-surface'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <span
                    className={`text-xs font-semibold uppercase tracking-wider ${
                      isPink ? 'text-on-secondary-container/90' : 'text-on-surface-variant'
                    }`}
                  >
                    {t.dueToday}
                  </span>
                  <h2 className="text-[28px] leading-[34px] font-extrabold tracking-tight tabular-nums">
                    {totalDue} {totalDue === 1 ? t.cardSingular : t.cards}
                  </h2>
                </div>
                <div
                  className={`flex shrink-0 items-center justify-center ${
                    isPink
                      ? 'size-11 rounded-full bg-surface-card text-primary'
                      : 'size-10 rounded-control-md bg-surface-high text-on-surface-variant'
                  }`}
                  aria-hidden="true"
                >
                  <Icon.Paw className="size-5.5" />
                </div>
              </div>

              <p className={`text-sm ${isPink ? 'text-on-secondary-container/90' : 'text-on-surface-variant'}`}>
                {dueDecksCount === 1 ? t.decksWaitingSingular : `${dueDecksCount} ${t.decksWaitingPlural}`}
              </p>

              <Button
                variant="primary"
                className="w-full"
                onClick={() => navigate({ name: 'study', deckId: null, mode: 'due', shuffle: false, reverse: false })}
              >
                <Icon.Play className="size-5" />
                {t.studyAllDue}
              </Button>
            </div>
          ) : (
            <div
              className={`flex items-center justify-center gap-2 rounded-card px-4 py-4 ${
                isPink
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'border border-outline-variant bg-surface-card text-on-surface-variant'
              }`}
            >
              <Icon.Paw className={`size-5 ${isPink ? '' : 'text-on-surface-variant'}`} />
              <span className="text-sm font-bold">{t.nothingDue}</span>
              <Icon.Celebrate className="size-5" />
            </div>
          )}
        </section>

        {/* Decks Section */}
        <section aria-label={t.decks} className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{t.decks}</h2>
            <span className="text-xs font-semibold text-on-surface-variant tabular-nums">
              {deckEntries.length} {deckEntries.length === 1 ? t.deckSingular : t.decks}
            </span>
          </div>

          {decks && decks.length === 0 && !creating && (
            <article className="flex w-full flex-col items-center gap-4 rounded-card-xl border border-dashed border-outline-variant bg-surface-card p-8 text-center">
              <CatMascot mood="curious" className="size-24" />
              <div className="flex max-w-[260px] flex-col gap-1">
                <h3 className="text-xl font-bold text-on-surface">{t.noDecksTitle}</h3>
                <p className="text-sm text-on-surface-variant">{t.noDecksDesc}</p>
              </div>
              <div className="w-full pt-1">
                <Button variant="primary" className="w-full" onClick={() => setCreating(true)}>
                  <Icon.AddCircle className="size-5" />
                  {t.createFirstDeck}
                </Button>
              </div>
            </article>
          )}

          {deckEntries.length > 0 && (
            <ul className="grid grid-cols-1 gap-2.5">
              {deckEntries.map(({ deck: d, stats: s }) => {
                const isDone = s.total > 0 && s.due === 0;
                const pct = Math.round(s.progress * 100);
                return (
                  <li key={d.id}>
                    <a
                      href={href({ name: 'deck', deckId: d.id })}
                      className="block w-full rounded-card border border-outline-variant bg-surface-card p-4 transition-colors duration-150 ease-out hover:border-primary hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex size-9 shrink-0 items-center justify-center rounded-control ${
                              isDone ? 'bg-tertiary-container text-on-tertiary-container' : ''
                            }`}
                            style={isDone ? undefined : { backgroundColor: `${d.color}20`, color: d.color }}
                            aria-hidden="true"
                          >
                            {isDone ? <Icon.CheckCircle className="size-5" /> : <Icon.Layers className="size-5" />}
                          </span>
                          <h3 className="truncate text-base font-bold text-on-surface">{d.name}</h3>
                        </div>

                        {s.due > 0 ? (
                          <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-secondary-container px-2.5 py-0.5 text-xs font-semibold text-on-secondary-container tabular-nums">
                            {s.due} {t.due}
                          </span>
                        ) : isDone ? (
                          <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-tertiary-container px-2.5 py-0.5 text-xs font-semibold text-on-tertiary-container">
                            {t.done}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <ProgressBar
                          value={s.progress}
                          color={isDone ? 'var(--color-tertiary)' : d.color}
                          className={isPink ? 'h-2' : 'h-1.5'}
                        />
                        <div className="flex items-center justify-between text-on-surface-variant">
                          <span className="text-sm tabular-nums">
                            {s.total} {s.total === 1 ? t.cardSingular : t.cards}
                          </span>
                          <span className="text-xs font-semibold tabular-nums">
                            {pct}% {t.learned}
                          </span>
                        </div>
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}

          {creating && (
            <DeckForm
              submitLabel={t.create}
              onCancel={() => setCreating(false)}
              onSubmit={async (name, color) => {
                const id = await createDeck(name, color);
                setCreating(false);
                navigate({ name: 'deck', deckId: id });
              }}
            />
          )}
        </section>
      </main>

      {!creating && (
        <div className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-xl justify-end px-4 pb-2">
          <IconButton
            label={t.newDeck}
            onClick={() => setCreating(true)}
            className="pointer-events-auto size-14 bg-primary text-on-primary shadow-lg hover:bg-primary-container"
          >
            <Icon.Plus className="size-7" />
          </IconButton>
        </div>
      )}
    </>
  );
}

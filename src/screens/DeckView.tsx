import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { DeckForm } from '../components/DeckForm';
import { PdfExportDialog } from '../components/PdfExportDialog';
import { Button, CatMascot, Header, Icon, IconButton, ProgressBar, Toggle } from '../components/ui';
import { shareOrDownloadBackup } from '../lib/backup';
import { type Card, db, deleteDeck, resetDeckProgress } from '../lib/db';
import { useI18n } from '../lib/i18n';
import { href, navigate, type StudyMode } from '../lib/router';
import { deckStats, selectCards } from '../lib/stats';
import { useImageUrl } from '../lib/useImageUrl';
import { useNow } from '../lib/useNow';

export function DeckView({ deckId }: { deckId: string }) {
  const { t } = useI18n();
  const now = useNow();
  const deck = useLiveQuery(() => db.decks.get(deckId), [deckId]);
  const cards = useLiveQuery(() => db.cards.where('deckId').equals(deckId).sortBy('createdAt'), [deckId]);
  const [mode, setMode] = useState<StudyMode>('due');
  const [shuffle, setShuffle] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [editing, setEditing] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [exporting, setExporting] = useState(false);

  if (deck === undefined && cards !== undefined) {
    // deck deleted or unknown id
    return <Header title="" backHref={href({ name: 'home' })} />;
  }
  if (!deck || !cards) return null;

  const s = deckStats(cards, now);
  const studyCount = selectCards(cards, mode, now).length;
  const q = query.trim().toLowerCase();
  const visibleCards = q
    ? cards.filter((c) => c.frontText.toLowerCase().includes(q) || c.backText.toLowerCase().includes(q))
    : cards;
  const modes: { id: StudyMode; label: string; count: number }[] = [
    { id: 'due', label: t.studyDue, count: s.due },
    { id: 'unknown', label: t.studyUnknown, count: s.unknown },
    { id: 'all', label: t.studyAll, count: s.total },
  ];

  return (
    <>
      <Header
        title={deck.name}
        backHref={href({ name: 'home' })}
        right={
          <>
            {cards.length > 0 && (
              <IconButton label={t.exportPdf} onClick={() => setPdfOpen(true)}>
                <Icon.FileText className="size-5" />
              </IconButton>
            )}
            <IconButton label={t.edit} onClick={() => setEditing((v) => !v)}>
              <Icon.Pencil className="size-5" />
            </IconButton>
          </>
        }
      />
      <main className="safe-bottom flex-1 space-y-4 px-4 pt-4 pb-24">
        {editing && (
          <div className="space-y-2">
            <DeckForm
              initialName={deck.name}
              initialColor={deck.color}
              submitLabel={t.save}
              onCancel={() => setEditing(false)}
              onSubmit={async (name, color) => {
                await db.decks.update(deck.id, { name, color });
                setEditing(false);
              }}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                disabled={exporting}
                onClick={async () => {
                  setExporting(true);
                  try {
                    await shareOrDownloadBackup(deck.id, deck.name);
                  } finally {
                    setExporting(false);
                  }
                }}
              >
                <Icon.Download className="size-4" />
                {t.exportDeck}
              </Button>
              {cards.length > 0 && (
                <Button variant="secondary" onClick={() => setPdfOpen(true)}>
                  <Icon.FileText className="size-4" />
                  {t.exportPdf}
                </Button>
              )}
              <Button
                variant="ghost"
                onClick={async () => {
                  if (confirm(t.confirmReset)) await resetDeckProgress(deck.id);
                }}
              >
                {t.resetProgress}
              </Button>
              <Button
                variant="danger"
                onClick={async () => {
                  if (confirm(t.confirmDeleteDeck)) {
                    await deleteDeck(deck.id);
                    navigate({ name: 'home' }, true);
                  }
                }}
              >
                <Icon.Trash className="size-4" />
                {t.delete}
              </Button>
            </div>
          </div>
        )}

        <section className="space-y-3 rounded-card border border-outline-variant bg-surface-card p-4 shadow-sm">
          <div className="grid grid-cols-3 text-center">
            <Stat value={s.total} label={t.cards} />
            <Stat value={s.due} label={t.due} />
            <Stat value={s.mastered} label={t.mastered} />
          </div>
          <div className="flex items-center gap-3 text-sm text-on-surface-variant">
            <ProgressBar value={s.progress} color={deck.color} />
            <span className="font-mono text-xs font-semibold tabular-nums">{Math.round(s.progress * 100)}%</span>
          </div>

          <div className="grid grid-cols-3 gap-1 rounded-control bg-surface-container p-1">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`min-h-11 rounded-control-sm px-1 text-sm leading-tight font-semibold transition ${
                  mode === m.id ? 'bg-surface-card text-on-surface shadow-sm' : 'text-on-surface-variant'
                }`}
              >
                {m.label}
                <span className="block font-mono text-xs opacity-75">{m.count}</span>
              </button>
            ))}
          </div>
          <Toggle checked={shuffle} onChange={setShuffle} label={t.shuffle} />
          <Toggle checked={reverse} onChange={setReverse} label={t.reverse} />
          <Button
            variant="primary"
            className="h-12 w-full"
            disabled={!studyCount}
            onClick={() => navigate({ name: 'study', deckId, mode, shuffle, reverse })}
          >
            <Icon.Play className="size-5" />
            {studyCount ? `${t.start} (${studyCount})` : t.noCardsToStudy}
          </Button>
        </section>

        <h2 className="px-1 pt-2 text-xs font-semibold tracking-wider text-on-surface-variant uppercase">
          {t.cards} ({cards.length})
        </h2>
        {cards.length > 0 && (
          <div className="relative">
            <Icon.Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchCards}
              aria-label={t.searchCards}
              className="h-11 w-full rounded-control border border-outline-variant bg-surface-card pr-10 pl-10 text-base text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
            />
            {query && (
              <IconButton
                label={t.cancel}
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-1 size-9 -translate-y-1/2 bg-transparent hover:bg-surface-high"
              >
                <Icon.X className="size-4" />
              </IconButton>
            )}
          </div>
        )}
        {cards.length === 0 && (
          <div className="rounded-card-xl border border-dashed border-outline-variant bg-surface-card p-6 text-center text-on-surface-variant">
            <CatMascot mood="curious" className="mb-3 size-24" />
            <p className="text-sm">{t.noCards}</p>
          </div>
        )}
        {cards.length > 0 && visibleCards.length === 0 && (
          <p className="rounded-card-xl border border-dashed border-outline-variant bg-surface-card p-8 text-center text-sm text-on-surface-variant">
            {t.noSearchResults}
          </p>
        )}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {visibleCards.map((c) => (
            <CardThumb key={c.id} card={c} />
          ))}
        </ul>
      </main>

      <div className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-xl justify-end px-4 pb-2">
        <a
          href={href({ name: 'card', deckId, cardId: null })}
          aria-label={t.newCard}
          className="pointer-events-auto grid size-14 place-items-center rounded-full bg-primary text-on-primary shadow-lg transition-transform duration-150 ease-out hover:bg-primary-container active:scale-95"
        >
          <Icon.Plus className="size-7" />
        </a>
      </div>
      {pdfOpen && (
        <PdfExportDialog
          deckId={deck.id}
          deckName={deck.name}
          cardCount={cards.length}
          onClose={() => setPdfOpen(false)}
        />
      )}
    </>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="text-2xl font-bold text-on-surface tabular-nums">{value}</div>
      <div className="text-xs text-on-surface-variant">{label}</div>
    </div>
  );
}

function CardThumb({ card }: { card: Card }) {
  const url = useImageUrl(card.frontImageId);
  return (
    <li>
      <a
        href={href({ name: 'card', deckId: card.deckId, cardId: card.id })}
        className="flex aspect-[3/4] flex-col overflow-hidden rounded-card border border-outline-variant bg-surface-card transition-colors duration-150 hover:border-primary"
      >
        {url ? (
          <img src={url} alt="" className="min-h-0 flex-1 object-cover" loading="lazy" />
        ) : (
          <div className="flex min-h-0 flex-1 items-center justify-center p-3 text-center font-semibold text-on-surface break-words">
            <span className="line-clamp-5">{card.frontText}</span>
          </div>
        )}
        {url && card.frontText && (
          <div className="truncate px-2.5 py-1.5 text-sm text-on-surface">{card.frontText}</div>
        )}
      </a>
    </li>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Header, Icon } from '../components/ui';
import { importBackup, shareOrDownloadBackup } from '../lib/backup';
import { type Lang, useI18n } from '../lib/i18n';
import { href } from '../lib/router';
import { type Theme, useTheme } from '../lib/theme';

const LANG_LABELS: Record<Lang, string> = { de: 'Deutsch', uk: 'Українська' };

export function Settings() {
  const { t, lang, setLang } = useI18n();
  const { theme, setTheme } = useTheme();
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const mergeRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);

  const themes: { id: Theme; label: string }[] = [
    { id: 'pink', label: t.themePink },
    { id: 'light', label: t.themeLight },
    { id: 'dark', label: t.themeDark },
  ];

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted, () => setPersisted(null));
  }, []);

  async function doExport() {
    setBusy(true);
    try {
      await shareOrDownloadBackup();
    } finally {
      setBusy(false);
    }
  }

  async function doImport(e: React.ChangeEvent<HTMLInputElement>, mode: 'merge' | 'replace') {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (mode === 'replace' && !confirm(t.confirmReplace)) return;
    setBusy(true);
    try {
      const r = await importBackup(f, mode);
      setMsg(`${t.imported}: ${r.decks} ${t.decks}, ${r.cards} ${t.cards}`);
    } catch (err) {
      setMsg(`${t.importFailed}: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Header title={t.settings} backHref={href({ name: 'home' })} />
      <main className="safe-bottom flex flex-1 flex-col gap-6 px-4 pt-4 pb-8">
        {/* DESIGN */}
        <section aria-label={t.theme} className="flex flex-col gap-2">
          <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{t.theme}</h2>
          <div className="grid grid-cols-3 gap-2">
            {themes.map((item) => {
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTheme(item.id)}
                  className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-card p-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    active
                      ? 'border-2 border-primary bg-secondary-container text-on-secondary-container'
                      : 'border border-outline-variant bg-surface-card text-on-surface hover:bg-surface-low'
                  }`}
                >
                  {item.id === 'pink' && <Icon.Paw className="size-5.5" />}
                  {item.id === 'light' && <Icon.Sun className="size-5.5" />}
                  {item.id === 'dark' && <Icon.Moon className="size-5.5" />}
                  <span className="text-center text-xs font-semibold">{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* SPRACHE */}
        <section aria-label={t.language} className="flex flex-col gap-2">
          <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{t.language}</h2>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(LANG_LABELS) as Lang[]).map((l) => {
              const active = lang === l;
              return (
                <button
                  key={l}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLang(l)}
                  className={`flex min-h-12 items-center justify-center gap-1.5 rounded-card px-4 py-2 text-sm font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    active
                      ? 'border-2 border-primary bg-secondary-container text-on-secondary-container'
                      : 'border border-outline-variant bg-surface-card text-on-surface hover:bg-surface-low'
                  }`}
                >
                  {active && <Icon.Check className="size-4.5" />}
                  <span>{LANG_LABELS[l]}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* SICHERUNG */}
        <section aria-label={t.backup} className="flex flex-col gap-2">
          <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{t.backup}</h2>
          <p className="px-1 text-sm text-on-surface-variant">{t.backupHint}</p>

          <ul className="divide-y divide-outline-variant overflow-hidden rounded-card border border-outline-variant bg-surface-card">
            <li>
              <button
                type="button"
                disabled={busy}
                onClick={doExport}
                className="flex min-h-12 w-full items-center gap-4 px-4 py-3 text-left transition-colors duration-150 hover:bg-surface-low disabled:opacity-40"
              >
                <Icon.Download className="size-5 shrink-0 text-primary" />
                <span className="text-sm text-on-surface">{t.exportBackup}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                disabled={busy}
                onClick={() => mergeRef.current?.click()}
                className="flex min-h-12 w-full items-center gap-4 px-4 py-3 text-left transition-colors duration-150 hover:bg-surface-low disabled:opacity-40"
              >
                <Icon.Merge className="size-5 shrink-0 text-primary" />
                <span className="text-sm text-on-surface">{t.importMerge}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                disabled={busy}
                onClick={() => replaceRef.current?.click()}
                className="flex min-h-12 w-full items-center gap-4 px-4 py-3 text-left transition-colors duration-150 hover:bg-error-container/40 disabled:opacity-40"
              >
                <Icon.Warning className="size-5 shrink-0 text-error" />
                <span className="text-sm text-error">{t.importReplace}</span>
              </button>
            </li>
          </ul>

          <input
            ref={mergeRef}
            type="file"
            accept=".zip,application/zip"
            hidden
            onChange={(e) => doImport(e, 'merge')}
          />
          <input
            ref={replaceRef}
            type="file"
            accept=".zip,application/zip"
            hidden
            onChange={(e) => doImport(e, 'replace')}
          />
          {msg && (
            <p className="rounded-control border border-outline-variant bg-surface-low px-3 py-2 text-sm text-on-surface">
              {msg}
            </p>
          )}
        </section>

        {/* SPEICHER */}
        {persisted !== null && (
          <section aria-label={t.storage} className="flex flex-col gap-2">
            <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{t.storage}</h2>
            <div
              className={`flex items-start gap-2.5 rounded-card border p-4 ${
                persisted
                  ? 'border-tertiary/30 bg-tertiary-container/40 text-on-tertiary-container'
                  : 'border-outline-variant bg-surface-low text-on-surface-variant'
              }`}
            >
              {persisted ? (
                <Icon.CheckCircle className="mt-0.5 size-5 shrink-0" />
              ) : (
                <Icon.Info className="mt-0.5 size-5 shrink-0" />
              )}
              <p className="text-sm">{persisted ? t.persisted : t.notPersisted}</p>
            </div>
          </section>
        )}

        <footer className="pt-2 text-center">
          <span className="font-mono text-xs text-on-surface-variant">CatCards v{__APP_VERSION__}</span>
        </footer>
      </main>
    </>
  );
}

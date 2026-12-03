import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { ImageCropper } from '../components/ImageCropper';
import { Button, Header, Icon, IconButton } from '../components/ui';
import { type CropRect, FULL_CROP, isIdentityCrop, type Rotation } from '../lib/crop';
import { db, deleteCard, upsertCard } from '../lib/db';
import { useI18n } from '../lib/i18n';
import { href, navigate } from '../lib/router';
import { useBlobUrl, useImageUrl } from '../lib/useImageUrl';

interface SideState {
  text: string;
  /** undefined = unchanged stored image, null = removed, Blob = newly picked */
  image: Blob | null | undefined;
}

const empty: SideState = { text: '', image: undefined };

export function CardEditor({ deckId, cardId, onDone }: { deckId: string; cardId: string | null; onDone?: () => void }) {
  const { t } = useI18n();
  const decks = useLiveQuery(() => db.decks.orderBy('createdAt').toArray(), []);
  const [targetDeckId, setTargetDeckId] = useState(deckId);
  const [front, setFront] = useState<SideState>(empty);
  const [back, setBack] = useState<SideState>(empty);
  const [stored, setStored] = useState<{ front: string | null; back: string | null }>({ front: null, back: null });
  const [loaded, setLoaded] = useState(cardId === null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    setTargetDeckId(deckId);
    if (!cardId) return;
    db.cards.get(cardId).then((c) => {
      if (!c) return onDone ? onDone() : navigate({ name: 'deck', deckId }, true);
      setTargetDeckId(c.deckId);
      setFront({ text: c.frontText, image: undefined });
      setBack({ text: c.backText, image: undefined });
      setStored({ front: c.frontImageId, back: c.backImageId });
      setLoaded(true);
    });
  }, [cardId, deckId, onDone]);

  const hasSide = (s: SideState, storedId: string | null) =>
    s.text.trim() !== '' || s.image instanceof Blob || (s.image === undefined && !!storedId);

  async function save(next: boolean) {
    if (!hasSide(front, stored.front)) {
      setError(t.cardNeedsFront);
      return;
    }
    if (!hasSide(back, stored.back)) {
      setError(t.cardNeedsBack);
      return;
    }
    setSaving(true);
    try {
      await upsertCard(targetDeckId, cardId, {
        frontText: front.text.trim(),
        frontImage: front.image,
        backText: back.text.trim(),
        backImage: back.image,
      });
      if (onDone) {
        onDone();
        return;
      }
      if (next) {
        setFront(empty);
        setBack(empty);
        setStored({ front: null, back: null });
        setError('');
        setFormKey((k) => k + 1);
        if (cardId) navigate({ name: 'card', deckId: targetDeckId, cardId: null }, true);
        window.scrollTo({ top: 0 });
      } else {
        navigate({ name: 'deck', deckId: targetDeckId }, true);
      }
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) return null;

  return (
    <>
      <Header
        title={cardId ? t.editCard : t.newCard}
        backHref={onDone ? undefined : href({ name: 'deck', deckId })}
        onBack={onDone}
        right={
          cardId && (
            <IconButton
              label={t.delete}
              className="bg-error-container/60 text-error hover:bg-error-container"
              onClick={async () => {
                if (confirm(t.confirmDeleteCard)) {
                  await deleteCard(cardId);
                  if (onDone) onDone();
                  else navigate({ name: 'deck', deckId }, true);
                }
              }}
            >
              <Icon.Trash className="size-5" />
            </IconButton>
          )
        }
      />
      <main key={formKey} className="safe-bottom flex-1 space-y-4 px-4 pt-4 pb-6">
        {decks && decks.length > 1 && (
          <label className="flex items-center justify-between gap-3 rounded-card border border-outline-variant bg-surface-card px-4 py-3">
            <span className="text-xs font-semibold tracking-wider text-on-surface-variant uppercase">
              {t.deckLabel}
            </span>
            <select
              value={targetDeckId}
              onChange={(e) => setTargetDeckId(e.target.value)}
              aria-label={t.deckLabel}
              className="min-w-0 rounded-control border border-outline-variant bg-surface-low px-3 py-2 text-sm font-semibold text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
            >
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <SideEditor
          title={t.front}
          placeholder={t.frontPlaceholder}
          state={front}
          storedImageId={stored.front}
          onChange={(s) => {
            setFront(s);
            setError('');
          }}
        />
        <SideEditor
          title={t.backSide}
          placeholder={t.backPlaceholder}
          state={back}
          storedImageId={stored.back}
          onChange={(s) => {
            setBack(s);
            setError('');
          }}
          rows={6}
        />
        {error && <p className="text-sm font-medium text-error">{error}</p>}
        <div className="flex gap-2">
          {!cardId && !onDone && (
            <Button className="flex-1" disabled={saving} onClick={() => save(true)}>
              {t.saveAndNext}
            </Button>
          )}
          <Button variant="primary" className="flex-1" disabled={saving} onClick={() => save(false)}>
            {t.save}
          </Button>
        </div>
      </main>
    </>
  );
}

function SideEditor({
  title,
  placeholder,
  state,
  storedImageId,
  onChange,
  rows = 2,
}: {
  title: string;
  placeholder: string;
  state: SideState;
  storedImageId: string | null;
  onChange: (s: SideState) => void;
  rows?: number;
}) {
  const { t } = useI18n();
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const storedUrl = useImageUrl(state.image === undefined ? storedImageId : null);
  const pickedUrl = useBlobUrl(state.image instanceof Blob ? state.image : null);
  const url = pickedUrl ?? storedUrl;
  const [cropSession, setCropSession] = useState<{
    source: Blob;
    initialCrop: CropRect;
    initialRotation: Rotation;
    isStored: boolean;
  } | null>(null);
  const [originalPick, setOriginalPick] = useState<{
    source: Blob;
    crop: CropRect;
    rotation: Rotation;
    isStored: boolean;
  } | null>(null);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setCropSession({ source: f, initialCrop: FULL_CROP, initialRotation: 0, isStored: false });
    }
    e.target.value = '';
  };

  const openCrop = async () => {
    if (originalPick) {
      setCropSession({
        source: originalPick.source,
        initialCrop: originalPick.crop,
        initialRotation: originalPick.rotation,
        isStored: originalPick.isStored,
      });
      return;
    }
    if (state.image instanceof Blob) {
      setCropSession({ source: state.image, initialCrop: FULL_CROP, initialRotation: 0, isStored: false });
      return;
    }
    if (state.image === undefined && storedImageId) {
      const row = await db.images.get(storedImageId);
      if (row?.blob) {
        setCropSession({ source: row.blob, initialCrop: FULL_CROP, initialRotation: 0, isStored: true });
      }
    }
  };

  return (
    <section className="space-y-3 rounded-card border border-outline-variant bg-surface-card p-4">
      <h2 className="text-xs font-semibold tracking-wider text-on-surface-variant uppercase">{title}</h2>
      {url ? (
        <div className="relative overflow-hidden rounded-control bg-surface-low">
          <img src={url} alt="" className="max-h-80 w-full object-contain" />
          <div className="absolute top-2 right-2 flex gap-1.5">
            <IconButton label={t.cropPhoto} onClick={openCrop} className="bg-black/60 text-white hover:bg-black/80">
              <Icon.Crop className="size-5" />
            </IconButton>
            <IconButton
              label={t.removePhoto}
              onClick={() => {
                setOriginalPick(null);
                onChange({ ...state, image: null });
              }}
              className="bg-black/60 text-white hover:bg-black/80"
            >
              <Icon.X className="size-5" />
            </IconButton>
          </div>
        </div>
      ) : null}
      {cropSession && (
        <ImageCropper
          source={cropSession.source}
          initialCrop={cropSession.initialCrop}
          initialRotation={cropSession.initialRotation}
          onCancel={() => setCropSession(null)}
          onApply={(blob, crop, rotation) => {
            if (cropSession.isStored && isIdentityCrop(crop, rotation)) {
              setOriginalPick(null);
              onChange({ ...state, image: undefined });
            } else {
              setOriginalPick({ source: cropSession.source, crop, rotation, isStored: cropSession.isStored });
              onChange({ ...state, image: blob });
            }
            setCropSession(null);
          }}
        />
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={() => cameraRef.current?.click()}>
          <Icon.Camera className="size-5" />
          {t.camera}
        </Button>
        <Button onClick={() => galleryRef.current?.click()}>
          <Icon.Image className="size-5" />
          {t.gallery}
        </Button>
      </div>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      <input ref={galleryRef} type="file" accept="image/*" hidden onChange={onFile} />
      <textarea
        value={state.text}
        onChange={(e) => onChange({ ...state, text: e.target.value })}
        placeholder={placeholder}
        aria-label={`${title} ${t.text}`}
        rows={rows}
        className="w-full resize-y rounded-control border border-outline-variant bg-surface-low p-3 text-base text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
      />
    </section>
  );
}

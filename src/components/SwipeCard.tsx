import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { Card } from '../lib/db';
import { useI18n } from '../lib/i18n';
import type { Grade } from '../lib/srs';
import { useImageUrl } from '../lib/useImageUrl';
import { Icon } from './ui';

export interface SwipeCardHandle {
  fling: (grade: Grade) => void;
  flip: () => void;
}

const THRESHOLD = 0.28; // fraction of card width
const FLING_MS = 220;

/**
 * Tap → flip. Drag right → "know", drag left → "don't know".
 * Vertical scrolling stays possible (touch-action: pan-y) for long back text.
 */
export const SwipeCard = forwardRef<SwipeCardHandle, { card: Card; reverse: boolean; onAnswer: (g: Grade) => void }>(
  function SwipeCard({ card, reverse, onAnswer }, ref) {
    const { t } = useI18n();
    const [flipped, setFlipped] = useState(false);
    const [dx, setDx] = useState(0);
    const [dragging, setDragging] = useState(false);
    const [leaving, setLeaving] = useState<Grade | null>(null);
    const start = useRef<{ x: number; y: number; t: number; id: number } | null>(null);
    const moved = useRef(false);
    const flingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const el = useRef<HTMLDivElement>(null);

    const clearFlingTimer = () => {
      if (flingTimer.current !== null) {
        clearTimeout(flingTimer.current);
        flingTimer.current = null;
      }
    };

    const fling = (g: Grade) => {
      if (leaving) return;
      setLeaving(g);
      setDragging(false);
      const w = el.current?.offsetWidth ?? 400;
      setDx(g === 'know' ? w * 1.6 : -w * 1.6);
      clearFlingTimer();
      flingTimer.current = setTimeout(() => {
        flingTimer.current = null;
        onAnswer(g);
      }, FLING_MS);
    };
    useImperativeHandle(ref, () => ({ fling, flip: () => setFlipped((f) => !f) }));

    // Reset state if the same component instance is reused for another card.
    // biome-ignore lint/correctness/useExhaustiveDependencies: reset on card change only
    useEffect(() => {
      clearFlingTimer();
      setFlipped(false);
      setDx(0);
      setLeaving(null);
      return clearFlingTimer;
    }, [card.id]);

    const onPointerDown = (e: React.PointerEvent) => {
      if (leaving || (e.pointerType === 'mouse' && e.button !== 0)) return;
      start.current = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      moved.current = false;
    };
    const onPointerMove = (e: React.PointerEvent) => {
      const s = start.current;
      if (!s || s.id !== e.pointerId) return;
      const ddx = e.clientX - s.x;
      const ddy = e.clientY - s.y;
      if (!moved.current && Math.hypot(ddx, ddy) > 8) {
        moved.current = true;
        if (Math.abs(ddx) > Math.abs(ddy)) {
          setDragging(true);
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } else {
          start.current = null; // vertical gesture → let the page/text scroll
          return;
        }
      }
      if (dragging || moved.current) setDx(ddx);
    };
    const onPointerUp = (e: React.PointerEvent) => {
      const s = start.current;
      start.current = null;
      if (!s || s.id !== e.pointerId) return;
      if (!moved.current) {
        setFlipped((f) => !f);
        return;
      }
      setDragging(false);
      const w = el.current?.offsetWidth ?? 400;
      const ddx = e.clientX - s.x;
      const velocity = ddx / Math.max(1, performance.now() - s.t); // px/ms
      if (Math.abs(ddx) > w * THRESHOLD || (Math.abs(velocity) > 0.6 && Math.abs(ddx) > 40)) {
        fling(ddx > 0 ? 'know' : 'dontKnow');
      } else {
        setDx(0);
      }
    };
    const onPointerCancel = () => {
      start.current = null;
      setDragging(false);
      if (!leaving) setDx(0);
    };

    const w = el.current?.offsetWidth ?? 400;
    const ratio = Math.max(-1, Math.min(1, dx / (w * THRESHOLD)));
    const frontSide = { label: t.front, text: card.frontText, imageId: card.frontImageId };
    const backSide = { label: t.backSide, text: card.backText, imageId: card.backImageId };
    const [a, b] = reverse ? [backSide, frontSide] : [frontSide, backSide];

    return (
      // biome-ignore lint/a11y/useSemanticElements: swipe surface with scrollable content; a <button> would block text scrolling
      <div
        ref={el}
        className="flip-scene relative h-full w-full touch-pan-y select-none"
        style={{
          transform: `translateX(${dx}px) rotate(${dx / 22}deg)`,
          transition: dragging ? 'none' : `transform ${FLING_MS}ms ease-out`,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        role="button"
        tabIndex={0}
        aria-label={t.tapToFlip}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
      >
        <div className={`flip-inner ${flipped ? 'is-flipped' : ''}`}>
          <Face side={a} hint={t.tapToFlip} flipLabel={t.flip} active={!flipped} />
          <Face side={b} back flipLabel={t.flip} active={flipped} />
        </div>
        {/* swipe feedback */}
        <div
          className="pointer-events-none absolute top-6 left-6 -rotate-12 rounded-control border-4 border-tertiary bg-surface-card/90 px-3 py-1 text-2xl font-extrabold text-tertiary"
          style={{ opacity: Math.max(0, ratio) }}
        >
          {t.know}
        </div>
        <div
          className="pointer-events-none absolute top-6 right-6 rotate-12 rounded-control border-4 border-error bg-surface-card/90 px-3 py-1 text-2xl font-extrabold text-error"
          style={{ opacity: Math.max(0, -ratio) }}
        >
          {t.dontKnow}
        </div>
      </div>
    );
  },
);

/** Static, non-interactive preview of the next card (shown under the swiping card). */
export function CardPreview({ card, reverse }: { card: Card; reverse: boolean }) {
  const { t } = useI18n();
  const side = reverse
    ? { label: t.backSide, text: card.backText, imageId: card.backImageId }
    : { label: t.front, text: card.frontText, imageId: card.frontImageId };
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 scale-[0.95] opacity-70">
      <Face side={side} />
    </div>
  );
}

function Face({
  side,
  back = false,
  active = true,
  hint,
  flipLabel,
}: {
  side: { label: string; text: string; imageId: string | null };
  back?: boolean;
  active?: boolean;
  hint?: string;
  flipLabel?: string;
}) {
  const url = useImageUrl(side.imageId);
  const textOnly = !url;
  return (
    <div
      className={`flip-face flex flex-col justify-between overflow-hidden rounded-card-xl border border-outline-variant bg-surface-card p-5 shadow-sm ${back ? 'flip-back' : ''} ${active ? '' : 'pointer-events-none'}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{side.label}</span>
        {flipLabel && (
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-low px-2.5 py-1 text-xs font-semibold text-primary">
            <Icon.Flip className="size-3.5" />
            {flipLabel}
          </span>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto py-3">
        {url && (
          <div className="min-h-0 w-full flex-1 overflow-hidden rounded-control bg-surface-low">
            <img src={url} alt="" draggable={false} className="h-full w-full object-contain" />
          </div>
        )}
        {side.text && (
          <div
            className={`w-full break-words whitespace-pre-wrap text-center text-on-surface ${
              textOnly
                ? 'flex items-center justify-center text-[26px] leading-[32px] font-extrabold sm:text-[28px] sm:leading-[34px]'
                : 'max-h-[45%] overflow-y-auto text-lg font-semibold'
            }`}
          >
            {side.text}
          </div>
        )}
      </div>

      <div className="flex min-h-5 items-center justify-center">
        {hint && (
          <div className="flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-on-surface-variant">
            <Icon.Paw className="size-3.5 text-primary/70" />
            <span>{hint}</span>
          </div>
        )}
      </div>
    </div>
  );
}

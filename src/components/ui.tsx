import type { ButtonHTMLAttributes, ReactNode, SVGProps } from 'react';
import { useI18n } from '../lib/i18n';
import { useTheme } from '../lib/theme';

export function CatLogo({ className = 'size-10' }: { className?: string }) {
  const { theme } = useTheme();
  const isPink = theme === 'pink';
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-control-md ${
        isPink
          ? 'bg-primary-container text-on-primary-container shadow-sm'
          : 'border border-outline-variant bg-surface-high text-on-surface'
      } ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="size-7" fill="none">
        <path
          d="M8 14L6 6L13 10C14.5 9.4 16.2 9 18 9C19.8 9 21.5 9.4 23 10L30 6L28 14C29.3 15.8 30 18 30 20.5C30 26.5 24.6 30 18 30C11.4 30 6 26.5 6 20.5C6 18 6.7 15.8 8 14Z"
          fill="currentColor"
        />
        <circle cx="13.5" cy="19.5" r="1.8" className={isPink ? 'fill-primary' : 'fill-surface-high'} />
        <circle cx="22.5" cy="19.5" r="1.8" className={isPink ? 'fill-primary' : 'fill-surface-high'} />
        <path
          d="M16.5 22.5L18 24L19.5 22.5"
          className={isPink ? 'stroke-primary' : 'stroke-surface-high'}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function Header({
  title,
  subtitle,
  backHref,
  onBack,
  right,
  bottom,
  centerTitle = false,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  backHref?: string;
  onBack?: () => void;
  right?: ReactNode;
  bottom?: ReactNode;
  centerTitle?: boolean;
}) {
  const { t } = useI18n();
  const hasBack = Boolean(onBack || backHref);
  return (
    <header className="safe-top sticky top-0 z-20 border-b border-outline-variant bg-surface-card px-4 py-2">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <div className={`flex min-w-0 items-center gap-2 ${centerTitle ? '' : 'flex-1'}`}>
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label={t.back}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-low text-on-surface transition-transform duration-150 ease-out hover:bg-surface-high active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Icon.ArrowBack className="size-5.5" />
            </button>
          ) : backHref ? (
            <a
              href={backHref}
              aria-label={t.back}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-low text-on-surface transition-transform duration-150 ease-out hover:bg-surface-high active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Icon.ArrowBack className="size-5.5" />
            </a>
          ) : (
            <CatLogo />
          )}
          {!centerTitle && (
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-bold leading-tight text-on-surface">{title}</h1>
              {subtitle && <div className="truncate font-mono text-xs text-on-surface-variant">{subtitle}</div>}
            </div>
          )}
        </div>
        {centerTitle && (
          <div className="flex min-w-0 flex-1 flex-col items-center text-center">
            <h1 className="max-w-full truncate text-base font-bold leading-tight text-on-surface">{title}</h1>
            {subtitle && (
              <div className="max-w-full truncate font-mono text-xs text-on-surface-variant tabular-nums">
                {subtitle}
              </div>
            )}
          </div>
        )}
        <div className={`flex shrink-0 items-center gap-1.5 ${hasBack && centerTitle && !right ? 'w-11' : ''}`}>
          {right}
        </div>
      </div>
      {bottom && <div className="pt-2">{bottom}</div>}
    </header>
  );
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
const variants: Record<Variant, string> = {
  primary: 'rounded-full bg-primary text-on-primary shadow-sm hover:bg-primary-container active:scale-95',
  secondary:
    'rounded-control bg-surface-card text-on-surface border border-outline-variant hover:bg-surface-low active:scale-95',
  ghost: 'rounded-control text-on-surface-variant hover:bg-surface-low active:scale-95',
  danger: 'rounded-control bg-error-container/50 text-error hover:bg-error-container active:scale-95',
};

export function Button({
  variant = 'secondary',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 px-4 text-sm font-bold transition-transform duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-40 ${variants[variant]} ${className}`}
      {...rest}
    />
  );
}

export function IconButton({
  label,
  children,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  // Default size & colours only when the caller doesn't set its own.
  const size = /(^|\s)size-/.test(className) ? '' : 'size-11';
  const text = /(^|\s)text-/.test(className) ? '' : 'text-on-surface';
  const bg = /(^|\s)(bg-|hover:bg-)/.test(className) ? '' : 'bg-surface-low hover:bg-surface-high';
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center rounded-full transition-transform duration-150 ease-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-35 ${size} ${text} ${bg} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function ProgressBar({ value, color, className = '' }: { value: number; color?: string; className?: string }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-surface-container ${className}`}>
      <div
        className={`h-full rounded-full transition-[width] ${color ? '' : 'bg-primary'}`}
        style={{
          width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`,
          ...(color ? { backgroundColor: color } : {}),
        }}
      />
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
      <span className="text-sm font-medium text-on-surface">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-surface-highest'}`}
      >
        <span
          className={`absolute top-0.5 size-6 rounded-full bg-surface-card shadow-sm transition-all ${checked ? 'left-[calc(100%-1.625rem)]' : 'left-0.5'}`}
        />
      </button>
    </label>
  );
}

const base = (p: SVGProps<SVGSVGElement>) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...p,
});

export const Icon = {
  ArrowBack: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  ),
  ChevronLeft: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  ),
  Plus: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  AddCircle: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  ),
  Settings: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </svg>
  ),
  Camera: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  ),
  Image: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
    </svg>
  ),
  Trash: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    </svg>
  ),
  X: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  ),
  Check: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  ),
  CheckCircle: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  Undo: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  ),
  Play: (p: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
      <path d="M8 5.14v14l11-7-11-7Z" />
    </svg>
  ),
  Flip: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M15 21h-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M12 1v22" />
      <path d="M19 7v2M19 15v2M19 11v2" />
      <path d="M5 7v10" />
    </svg>
  ),
  Pencil: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  ),
  Search: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  ),
  Download: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  ),
  Merge: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="m8 6 4-4 4 4" />
      <path d="M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22" />
      <path d="m20 22-5-5" />
    </svg>
  ),
  Warning: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  ),
  Info: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  ),
  Sun: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  ),
  Moon: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  ),
  Celebrate: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M5.8 11.3 2 22l10.7-3.79" />
      <path d="M4 3h.01M22 8h.01M15 2h.01M22 20h.01" />
      <path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12v0c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10" />
      <path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11v0c-.11.7-.72 1.22-1.43 1.22H17" />
      <path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98v0C9.52 4.9 9 5.52 9 6.23V7" />
    </svg>
  ),
  Layers: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
      <path d="m22 12-8.58 3.91a2 2 0 0 1-1.66 0L2 12" />
      <path d="m22 17-8.58 3.91a2 2 0 0 1-1.66 0L2 17" />
    </svg>
  ),
  FileText: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8M16 13H8M16 17H8" />
    </svg>
  ),
  Crop: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M6 2v14a2 2 0 0 0 2 2h14" />
      <path d="M18 22V8a2 2 0 0 0-2-2H2" />
    </svg>
  ),
  RotateCw: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  ),
  Paw: (p: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
      <ellipse cx="12" cy="16.5" rx="5.2" ry="4.2" />
      <circle cx="6.2" cy="10.5" r="2.2" />
      <circle cx="9.8" cy="8" r="2.2" />
      <circle cx="14.2" cy="8" r="2.2" />
      <circle cx="17.8" cy="10.5" r="2.2" />
    </svg>
  ),
};

export function CatMascot({
  mood = 'curious',
  className = 'size-24',
}: {
  mood?: 'curious' | 'cheer';
  className?: string;
}) {
  const { theme } = useTheme();
  const isPink = theme === 'pink';
  return (
    <div
      className={`mx-auto flex items-center justify-center rounded-full ${
        isPink ? 'bg-surface-low' : 'bg-surface-container'
      } ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 96 96" className="h-[82%] w-[82%] select-none" fill="none">
        <path
          d="M24 38L18 16L36 27C39.6 25.4 43.7 24.5 48 24.5C52.3 24.5 56.4 25.4 60 27L78 16L72 38C75.5 42.8 77.5 48.6 77.5 55C77.5 70.5 64.3 80 48 80C31.7 80 18.5 70.5 18.5 55C18.5 48.6 20.5 42.8 24 38Z"
          className={
            isPink ? 'fill-surface-card stroke-primary-container' : 'fill-surface-card stroke-on-surface-variant'
          }
          strokeWidth={isPink ? 3 : 2.5}
          strokeLinejoin="round"
        />
        <path
          d="M25 24L32 28.5L26.5 34L25 24Z"
          className={isPink ? 'fill-secondary-container' : 'fill-surface-variant'}
        />
        <path
          d="M71 24L64 28.5L69.5 34L71 24Z"
          className={isPink ? 'fill-secondary-container' : 'fill-surface-variant'}
        />
        {mood === 'cheer' ? (
          <>
            <path d="M32 52Q37 46 42 52" className="stroke-on-surface" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M54 52Q59 46 64 52" className="stroke-on-surface" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="37" cy="51" r="3.4" className="fill-on-surface" />
            <circle cx="59" cy="51" r="3.4" className="fill-on-surface" />
          </>
        )}
        {isPink && (
          <>
            <ellipse cx="30" cy="58" rx="4.5" ry="2.8" className="fill-secondary-container" />
            <ellipse cx="66" cy="58" rx="4.5" ry="2.8" className="fill-secondary-container" />
          </>
        )}
        <path
          d="M45 55.5L48 58.5L51 55.5"
          className="stroke-on-surface"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 50H23M13 56H23M73 50H82M73 56H83"
          className={isPink ? 'stroke-primary-container' : 'stroke-outline'}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

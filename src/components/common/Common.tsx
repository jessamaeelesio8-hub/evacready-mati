import type { ReactNode } from 'react';
import { ShieldCheck, WifiOff, AlertTriangle, Info, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useOnline } from '../../contexts/OnlineContext';
import { isSupabaseConfigured } from '../../services/supabase/client';
import { cn, formatDateTime } from '../../utils/format';

export function BrandLogo({ dark = false, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={cn(
          'flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[8px]',
          dark ? 'bg-nav-mark text-white' : 'bg-navy text-white',
        )}
      >
        <ShieldCheck className="h-[19px] w-[19px]" />
      </span>
      {!compact && (
        <span className={cn('text-[15px] font-semibold leading-5 whitespace-nowrap', dark ? 'text-white' : 'text-navy')}>
          EvacReady Mati
        </span>
      )}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  badge,
  actions,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  badge?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-eyebrow">{eyebrow}</p>
        <h1 className="text-page-title mt-0.5 text-ink">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[13px] leading-5 text-muted">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {badge && (
          <span className="rounded-full bg-tint-blue px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-deep-blue">
            {badge}
          </span>
        )}
        {actions}
      </div>
    </div>
  );
}

export function OfflineBanner({ isStale, cachedAt }: { isStale?: boolean; cachedAt?: string | null }) {
  const { isOnline } = useOnline();
  if (isOnline && !isStale) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-2 rounded-[10px] border border-warning/40 bg-tint-amber px-3.5 py-2.5 text-[12px] text-ink"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#b45309]" />
      <span className="font-semibold">
        {!isOnline ? 'You are offline.' : 'Showing cached snapshot.'}
      </span>
      <span className="text-muted">
        {cachedAt
          ? `Last synced ${formatDateTime(cachedAt)}. Live updates are unavailable and changes cannot be saved until reconnected.`
          : 'Live information is unavailable. Do not rely on outdated statuses for emergency decisions.'}
      </span>
    </div>
  );
}

export function SetupNotice() {
  if (isSupabaseConfigured) return null;
  return (
    <div className="flex items-start gap-2.5 rounded-[10px] border border-info/30 bg-tint-info/60 px-3.5 py-2.5 text-[12px] text-ink">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-info" />
      <p>
        <span className="font-semibold">Supabase not configured:</span> Copy{' '}
        <code className="rounded bg-white/80 px-1 py-0.5 text-[11px]">.env.example</code> to{' '}
        <code className="rounded bg-white/80 px-1 py-0.5 text-[11px]">.env.local</code>, add your Supabase URL and
        anon key, and run the SQL migrations in <code className="rounded bg-white/80 px-1 py-0.5 text-[11px]">supabase/migrations/</code>.
      </p>
    </div>
  );
}

export function AlertBanner({
  title,
  description,
  actionTo,
  actionLabel = 'View alerts',
}: {
  title: string;
  description: string;
  actionTo?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-emergency/20 bg-tint-red px-3.5 py-2.5">
      <div className="flex min-w-0 items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-emergency" />
        <div className="min-w-0">
          <p className="text-[13px] font-semibold leading-5 text-[#991b1b]">{title}</p>
          <p className="text-[12px] leading-4 text-[#991b1b]/85">{description}</p>
        </div>
      </div>
      {actionTo && (
        <Link
          to={actionTo}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] border border-line bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink hover:bg-bg"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function KpiCard({
  icon,
  iconBg,
  value,
  label,
  sublabel,
}: {
  icon: ReactNode;
  iconBg: string;
  value: string | number;
  label: string;
  sublabel: string;
}) {
  return (
    <div className="card flex flex-col gap-1.5 p-3.5 shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-2.5">
        <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-white', iconBg)}>
          {icon}
        </div>
        <span className="text-[22px] font-semibold leading-7 tracking-tight text-ink">{value}</span>
      </div>
      <p className="text-[13px] font-semibold leading-5 text-ink">{label}</p>
      <p className="text-[11px] leading-4 text-muted">{sublabel}</p>
    </div>
  );
}

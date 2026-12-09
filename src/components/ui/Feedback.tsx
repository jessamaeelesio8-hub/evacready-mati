import type { ReactNode } from 'react';
import { AlertCircle, Inbox, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { cn } from '../../utils/format';

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-tint-blue text-deep-blue">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="mt-3 text-[15px] font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-md text-[13px] text-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card flex flex-col items-center justify-center border-emergency/30 bg-tint-red/40 px-6 py-10 text-center">
      <AlertCircle className="h-7 w-7 text-emergency" />
      <h3 className="mt-2.5 text-[15px] font-semibold text-ink">Unable to load data</h3>
      <p className="mt-1 max-w-md text-[13px] text-muted">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-4">
          Try again
        </Button>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-[8px] bg-line/70', className)} />;
}

export function ProgressBar({
  value,
  tone = 'success',
  className,
}: {
  value: number;
  tone?: 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const barColors = {
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-emergency',
    info: 'bg-info',
  };
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-line/70', className)}>
      <div className={cn('h-full rounded-full transition-all', barColors[tone])} style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (next: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 text-[12px] text-muted">
      <span>
        {totalItems} {totalItems === 1 ? 'record' : 'records'}
      </span>
      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>
        <span className="rounded-[8px] border border-line bg-surface px-3 py-1.5 font-semibold text-ink">
          Page {page} of {Math.max(1, totalPages)}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

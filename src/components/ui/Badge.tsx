import type { ReactNode } from 'react';
import type { Tone } from '../../utils/constants';
import { cn } from '../../utils/format';

const TONE_CLASSES: Record<Tone, string> = {
  success: 'bg-tint-green text-[#15803d]',
  warning: 'bg-tint-amber text-[#b45309]',
  danger: 'bg-tint-red text-emergency',
  info: 'bg-tint-info text-info',
  relief: 'bg-tint-purple text-relief',
  neutral: 'bg-field text-muted',
  navy: 'bg-tint-blue text-deep-blue',
};

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-[16px] whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/format';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'white';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-navy text-white border border-navy hover:bg-deep-blue active:bg-navy/90',
  secondary: 'bg-surface text-ink border border-line hover:bg-bg active:bg-field',
  danger: 'bg-emergency text-white border border-emergency hover:bg-emergency/90',
  ghost: 'bg-transparent text-ink border border-transparent hover:bg-field',
  white: 'bg-white text-navy border border-white hover:bg-bg',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-[34px] px-3 py-1.5 text-[12px] rounded-[8px]',
  md: 'min-h-[40px] px-4 py-2 text-[13px] rounded-[8px]',
  lg: 'min-h-[44px] px-5 py-2.5 text-[14px] rounded-[8px]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled,
    className,
    children,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold leading-5 transition-colors cursor-pointer select-none',
        'disabled:opacity-55 disabled:cursor-not-allowed',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
});

import {
  forwardRef,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/format';

const BASE_FIELD =
  'w-full rounded-[8px] border border-line bg-field px-3 py-2 text-[14px] text-ink placeholder:text-muted transition-colors focus:border-deep-blue focus:bg-surface focus:outline-none disabled:opacity-60';

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-[13px] font-semibold leading-[18px] text-ink">
        {label}
        {required && <span className="ml-0.5 text-emergency">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-[12px] leading-4 text-emergency" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[12px] leading-4 text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }>(
  function Input({ hasError, className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(BASE_FIELD, 'min-h-[40px]', hasError && 'border-emergency focus:border-emergency', className)}
        {...props}
      />
    );
  },
);

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }>(
  function Select({ hasError, className, children, ...props }, ref) {
    return (
      <select
        ref={ref}
        className={cn(BASE_FIELD, 'min-h-[40px] cursor-pointer', hasError && 'border-emergency', className)}
        {...props}
      >
        {children}
      </select>
    );
  },
);

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }
>(function Textarea({ hasError, className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(BASE_FIELD, 'min-h-[92px] resize-y', hasError && 'border-emergency', className)}
      {...props}
    />
  );
});

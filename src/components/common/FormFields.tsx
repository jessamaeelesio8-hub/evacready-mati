import { forwardRef } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, hint, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1">
    {label && <label className="text-sm font-medium text-[#172B3A]">{label}</label>}
    <input
      ref={ref}
      className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition-colors ${error ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-[#123047]'} ${className}`}
      {...props}
    />
    {error && <p className="text-xs text-red-600">{error}</p>}
    {hint && !error && <p className="text-xs text-[#64748B]">{hint}</p>}
  </div>
))
Input.displayName = 'Input'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ label, error, options, placeholder, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1">
    {label && <label className="text-sm font-medium text-[#172B3A]">{label}</label>}
    <select
      ref={ref}
      className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition-colors bg-white ${error ? 'border-red-400' : 'border-gray-200 focus:border-[#123047]'} ${className}`}
      {...props}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    {error && <p className="text-xs text-red-600">{error}</p>}
  </div>
))
Select.displayName = 'Select'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ label, error, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1">
    {label && <label className="text-sm font-medium text-[#172B3A]">{label}</label>}
    <textarea
      ref={ref}
      rows={3}
      className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition-colors resize-none ${error ? 'border-red-400' : 'border-gray-200 focus:border-[#123047]'} ${className}`}
      {...props}
    />
    {error && <p className="text-xs text-red-600">{error}</p>}
  </div>
))
Textarea.displayName = 'Textarea'

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(({ label, className = '', ...props }, ref) => (
  <label className="flex items-center gap-2 cursor-pointer">
    <input ref={ref} type="checkbox" className={`w-4 h-4 rounded border-gray-300 text-[#123047] ${className}`} {...props} />
    <span className="text-sm text-[#172B3A]">{label}</span>
  </label>
))
Checkbox.displayName = 'Checkbox'

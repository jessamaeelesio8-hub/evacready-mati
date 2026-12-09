interface BadgeProps {
  label: string
  bg: string
  text: string
  className?: string
}

export function Badge({ label, bg, text, className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bg} ${text} ${className}`}>
      {label}
    </span>
  )
}

export function StatusBadge({ status, colors }: { status: string; colors: Record<string, { bg: string; text: string }> }) {
  const c = colors[status] || { bg: 'bg-gray-100', text: 'text-gray-700' }
  return <Badge label={status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())} bg={c.bg} text={c.text} />
}

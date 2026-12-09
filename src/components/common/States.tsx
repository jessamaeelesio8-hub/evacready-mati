import { AlertTriangle, RefreshCw } from 'lucide-react'

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

export function ErrorState({ message = 'Something went wrong.', onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <AlertTriangle className="w-10 h-10 text-red-500" />
      <p className="text-[#64748B] text-sm">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="flex items-center gap-2 text-sm text-[#123047] hover:underline">
          <RefreshCw className="w-4 h-4" /> Retry
        </button>
      )}
    </div>
  )
}

export function EmptyState({ message = 'No records found.', icon }: { message?: string; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      {icon || <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 text-2xl">📭</div>}
      <p className="text-[#64748B] text-sm">{message}</p>
    </div>
  )
}

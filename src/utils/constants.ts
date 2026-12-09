export const MATI_CENTER: [number, number] = [6.9530, 126.2144]
export const MATI_BOUNDS: [[number, number], [number, number]] = [[6.7, 126.0], [7.2, 126.5]]

export const STATUS_COLORS = {
  available: { bg: 'bg-green-100', text: 'text-green-800', dot: '#16A34A' },
  nearly_full: { bg: 'bg-amber-100', text: 'text-amber-800', dot: '#F59E0B' },
  full: { bg: 'bg-red-100', text: 'text-red-800', dot: '#DC2626' },
  unavailable: { bg: 'bg-gray-100', text: 'text-gray-600', dot: '#9CA3AF' },
}

export const SEVERITY_COLORS = {
  low: { bg: 'bg-blue-100', text: 'text-blue-800' },
  moderate: { bg: 'bg-amber-100', text: 'text-amber-800' },
  high: { bg: 'bg-orange-100', text: 'text-orange-800' },
  critical: { bg: 'bg-red-100', text: 'text-red-800' },
}

export const REPORT_STATUS_COLORS = {
  pending: { bg: 'bg-gray-100', text: 'text-gray-700' },
  under_review: { bg: 'bg-blue-100', text: 'text-blue-800' },
  verified: { bg: 'bg-green-100', text: 'text-green-800' },
  resolved: { bg: 'bg-teal-100', text: 'text-teal-800' },
  rejected: { bg: 'bg-red-100', text: 'text-red-800' },
}

export const PRIORITY_COLORS = {
  low: { bg: 'bg-gray-100', text: 'text-gray-700' },
  normal: { bg: 'bg-blue-100', text: 'text-blue-800' },
  high: { bg: 'bg-amber-100', text: 'text-amber-800' },
  urgent: { bg: 'bg-red-100', text: 'text-red-800' },
}

export const AVAILABILITY_COLORS = {
  available: { bg: 'bg-green-100', text: 'text-green-800' },
  limited: { bg: 'bg-amber-100', text: 'text-amber-800' },
  out_of_stock: { bg: 'bg-red-100', text: 'text-red-800' },
  unknown: { bg: 'bg-gray-100', text: 'text-gray-600' },
}

export const VERIFICATION_COLORS = {
  reported: { bg: 'bg-gray-100', text: 'text-gray-700' },
  verified: { bg: 'bg-green-100', text: 'text-green-800' },
  resolved: { bg: 'bg-teal-100', text: 'text-teal-800' },
  rejected: { bg: 'bg-red-100', text: 'text-red-800' },
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return 'N/A'
  return new Date(dateStr).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return 'N/A'
  return new Date(dateStr).toLocaleString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function formatLabel(str: string): string {
  return str.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

export function getCapacityPercent(occupancy: number, capacity: number): number {
  if (capacity === 0) return 0
  return Math.round((occupancy / capacity) * 100)
}

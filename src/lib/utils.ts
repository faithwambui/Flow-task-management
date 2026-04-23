import { formatDistanceToNow, isPast, isToday, differenceInDays } from 'date-fns'
import clsx from 'clsx'

export { clsx }

// ─── Date helpers ─────────────────────────────────────────────────────────────

export function deadlineStatus(dateStr: string): {
  label: string
  variant: 'overdue' | 'today' | 'soon' | 'normal'
} {
  if (!dateStr) return { label: '—', variant: 'normal' }

  const date = new Date(dateStr)
  date.setHours(23, 59, 59)

  if (isPast(date) && !isToday(date)) {
    const days = Math.abs(differenceInDays(date, new Date()))
    return { label: `${days}d overdue`, variant: 'overdue' }
  }
  if (isToday(date)) {
    return { label: 'Due today', variant: 'today' }
  }
  const diff = differenceInDays(date, new Date())
  if (diff <= 2) {
    return { label: `${diff}d left`, variant: 'soon' }
  }
  return {
    label: date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    variant: 'normal',
  }
}

export function relativeTime(ts: number): string {
  return formatDistanceToNow(new Date(ts), { addSuffix: true })
}

export function todayIso(): string {
  return new Date().toISOString().split('T')[0]
}

export function daysFromNow(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

// ─── ID generator ─────────────────────────────────────────────────────────────

export function nanoid(): string {
  return Math.random().toString(36).slice(2, 10)
}

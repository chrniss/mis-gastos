import type { Period } from './types'

export function todayISO(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Monday-based start of week. */
export function startOfWeek(date: Date): Date {
  const d = new Date(date)
  const day = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - day)
  d.setHours(0, 0, 0, 0)
  return d
}

export function rangeFor(period: Period, reference: Date): { from: Date; to: Date } {
  const from = new Date(reference)
  from.setHours(0, 0, 0, 0)
  const to = new Date(from)

  if (period === 'week') {
    const start = startOfWeek(reference)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    return { from: start, to: end }
  }
  if (period === 'month') {
    const start = new Date(reference.getFullYear(), reference.getMonth(), 1)
    const end = new Date(reference.getFullYear(), reference.getMonth() + 1, 0)
    return { from: start, to: end }
  }
  return { from, to }
}

export function shiftPeriod(period: Period, reference: Date, delta: number): Date {
  const d = new Date(reference)
  if (period === 'day') d.setDate(d.getDate() + delta)
  if (period === 'week') d.setDate(d.getDate() + delta * 7)
  if (period === 'month') d.setMonth(d.getMonth() + delta)
  return d
}

export function inRange(iso: string, from: Date, to: Date): boolean {
  const d = parseISO(iso).getTime()
  return d >= from.getTime() && d <= to.getTime()
}

const dayFmt = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
const shortFmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' })
const monthFmt = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' })

export function labelFor(period: Period, reference: Date): string {
  const { from, to } = rangeFor(period, reference)
  if (period === 'day') return capitalize(dayFmt.format(from))
  if (period === 'week') return `${shortFmt.format(from)} – ${shortFmt.format(to)}`
  return capitalize(monthFmt.format(from))
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatDay(iso: string): string {
  return capitalize(dayFmt.format(parseISO(iso)))
}

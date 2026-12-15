import type { Alert } from '../types'

export function getRiskScore(alert: Alert): number {
  return Math.max(alert.st, alert.tp) * 0.8 + 0.1 * alert.f + 0.1 * alert.sv
}

export function formatTime(minutesAgo: number): string {
  return new Date(Date.now() - minutesAgo * 60_000).toTimeString().slice(0, 5)
}

export function formatDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

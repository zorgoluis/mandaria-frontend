import type { CandidateStatus, DispatchStatus } from './types'

export const dispatchStatusLabels: Record<DispatchStatus, string> = {
  OPEN: 'Disponible',
  CLAIMED: 'Tomado',
  EXPIRED: 'Expirado',
  CANCELLED: 'Cancelado',
  DELIVERED: 'Entregado',
  RETURNED: 'Devuelto al origen',
}
export const candidateStatusLabels: Record<CandidateStatus, string> = {
  OFFERED: 'Ofrecido',
  CLAIMED: 'Tomado',
  RELEASED: 'Liberado',
}
/** Remaining claim window. The countdown is informative: the backend decides expiration. */
export function remaining(expiresAt: string, now: number) {
  const ms = Date.parse(expiresAt) - now
  if (!Number.isFinite(ms) || ms <= 0) return null
  const total = Math.ceil(ms / 1000)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const two = (n: number) => String(n).padStart(2, '0')
  return hours
    ? `${hours}:${two(minutes)}:${two(seconds)}`
    : `${minutes}:${two(seconds)}`
}

/** Dispatch cancellationReason is a backend code; never render it raw. */
export function dispatchCancellationLabel(value: string | null) {
  if (!value) return 'Sin motivo registrado'
  return value === 'DELIVERY_REQUEST_CANCELLED'
    ? 'La solicitud de entrega fue cancelada.'
    : 'Cancelado por el sistema.'
}

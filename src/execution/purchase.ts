import { useSyncExternalStore } from 'react'
import type { AdminDispatch } from '../dispatch/types'
import type { Execution, ResolutionType } from './types'

/**
 * «Comprar» without a return to the store (backend 1.18.0, PURCHASE_NO_RETURN_ENABLED).
 * The admin API does not expose the switch, so the web never assumes it is on: it offers the
 * purchase resolutions only on a direct «Comprar» already picked up and learns from the 409
 * codes what this backend rejects. Against a backend without #64 those options disappear after
 * its first rejection and RETURN_TO_ORIGIN / TRANSFER keep working as before.
 */
export const resolutionTypeLabels: Record<ResolutionType, string> = {
  RETURN_TO_ORIGIN: 'Devolución al origen',
  TRANSFER: 'Transferencia de custodia',
  RETRY_DELIVERY: 'Reintentar entrega (segunda vuelta)',
  CLOSE_UNDELIVERED: 'Cerrar como no entregado',
}
/** Recorded resolution, as shown in the incident detail. */
export const resolutionResultLabels: Record<ResolutionType, string> = {
  RETURN_TO_ORIGIN: 'Devuelto al origen (RETURNED)',
  TRANSFER: 'Transferencia de custodia',
  RETRY_DELIVERY: 'Reintento de entrega (segunda vuelta)',
  CLOSE_UNDELIVERED: 'No entregado (cierre sin regreso a la tienda)',
}
export const UNDELIVERED_LABEL = 'No entregado'
/** Same window the backend applies: 1 day from the first incident of the current custody. */
export const PURCHASE_RETRY_WINDOW_MS = 24 * 60 * 60 * 1000

/** A direct customer request whose courier advances the goods: the backend's «Comprar». */
export function isDirectPurchase(
  dispatch: Pick<AdminDispatch, 'goods' | 'deliveryRequest'> | undefined,
) {
  return (
    !!dispatch &&
    dispatch.goods?.paymentMode === 'COURIER_ADVANCE' &&
    dispatch.deliveryRequest.integrationClientId === null
  )
}
const pickedUp: readonly string[] = ['PICKED_UP', 'TO_DROPOFF', 'AT_DROPOFF']
/** The goods were bought and are with the courier. Before pickup nothing was advanced. */
export const goodsHeld = (e: Pick<Execution, 'phase' | 'custodyStatus'>) =>
  e.custodyStatus === 'HELD' && !!e.phase && pickedUp.includes(e.phase)

export interface PurchaseRules {
  /** 409 PURCHASE_RETURN_NOT_ALLOWED: this backend forbids returning this «Comprar». */
  returnNotAllowed: boolean
  /** 409 PURCHASE_RESOLUTION_NOT_APPLICABLE or a validation rejection of the new types. */
  purchaseUnavailable: boolean
  /** 409 PURCHASE_RETRY_ALREADY_USED or PURCHASE_RETRY_EXPIRED. */
  retryClosed: boolean
}
const none: PurchaseRules = {
  returnNotAllowed: false,
  purchaseUnavailable: false,
  retryClosed: false,
}
let rules: Readonly<Record<string, PurchaseRules>> = {}
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
/** What this tab learned from the server for one dispatch. Never persisted: a reload asks again. */
export function usePurchaseRules(dispatchId: string): PurchaseRules {
  return useSyncExternalStore(subscribe, () => rules[dispatchId] ?? none)
}
export function notePurchaseRejection(
  dispatchId: string,
  type: string,
  error: { status: number; code: string | null; details: string[] },
) {
  const { code } = error
  const next = { ...(rules[dispatchId] ?? none) }
  if (code === 'PURCHASE_RETURN_NOT_ALLOWED') next.returnNotAllowed = true
  else if (
    code === 'PURCHASE_RESOLUTION_NOT_APPLICABLE' ||
    // A backend without #64 rejects the unknown type in its DTO validation.
    ((type === 'RETRY_DELIVERY' || type === 'CLOSE_UNDELIVERED') &&
      error.status === 400 &&
      code === 'VALIDATION_ERROR' &&
      error.details.some((d) => d.startsWith('type must be one of')))
  )
    next.purchaseUnavailable = true
  else if (
    code === 'PURCHASE_RETRY_ALREADY_USED' ||
    code === 'PURCHASE_RETRY_EXPIRED'
  )
    next.retryClosed = true
  else return
  rules = { ...rules, [dispatchId]: next }
  listeners.forEach((fn) => fn())
}
/** Isolated tests only. */
export function resetPurchaseRules() {
  rules = {}
  listeners.forEach((fn) => fn())
}

/** Options the admin may choose, in order. The server still validates every rule. */
export function resolutionOptions(
  purchase: boolean,
  learned: PurchaseRules,
): ResolutionType[] {
  const options: ResolutionType[] = []
  if (!(purchase && learned.returnNotAllowed)) options.push('RETURN_TO_ORIGIN')
  options.push('TRANSFER')
  if (purchase && !learned.purchaseUnavailable) {
    if (!learned.retryClosed) options.push('RETRY_DELIVERY')
    options.push('CLOSE_UNDELIVERED')
  }
  return options
}

/** The «No entregado» outcome as the admin API reports it on the delivery request. */
export const isUndelivered = (request: {
  status: string
  cancellationReason?: string | null
}) =>
  request.status === 'CANCELLED' && request.cancellationReason === 'UNDELIVERED'

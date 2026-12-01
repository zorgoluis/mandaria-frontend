import type { ShippingPayment } from '../shipping/Payment'
import type { Page } from '../types/api'
export const phases = [
  'TO_PICKUP',
  'AT_PICKUP',
  'PICKED_UP',
  'TO_DROPOFF',
  'AT_DROPOFF',
] as const
export type Phase = (typeof phases)[number]
export const reasons = [
  'RECIPIENT_UNAVAILABLE',
  'DELIVERY_REFUSED',
  'VEHICLE_FAILURE',
  'SAFETY_CONCERN',
  'OTHER',
] as const
export type Reason = (typeof reasons)[number]
export interface Execution {
  deliveryConfirmation?: import('./delivery-confirmation').DeliveryConfirmation
  trackingMode: 'DETAILED'
  revision: number
  phase: Phase | null
  activeAssignmentId: string | null
  custodyStatus: 'NOT_COLLECTED' | 'HELD' | 'RETURNED' | 'DELIVERED'
  openIncidentId: string | null
  allowedActions: string[]
  lastRecordedAt: string
}
export type TrackingMode = 'LEGACY' | 'DETAILED' | null
export interface ExecutionFields {
  deliveryConfirmation?: import('./delivery-confirmation').DeliveryConfirmation
  shippingPayment?: ShippingPayment | null
  trackingMode?: TrackingMode
  execution?: Execution
  collectionActionAllowed?: boolean
  advanceToOriginAllowed?: boolean
}
export interface ExecutionEvent {
  kind: string
  phase: number
  revision: number
  assignmentId: string
  actorUserId: string | null
  actorRole: string | null
  source: string
  recordedAt: string
}
export interface ExecutionDetail {
  execution: Execution | null
  events: Page<ExecutionEvent>
}
export interface Scope {
  surface: 'provider' | 'driver' | 'admin'
  dispatchId: string
  providerId?: string
}
export interface Command {
  assignmentId: string
  expectedRevision: number
}
export interface Advance extends Command {
  phase: Phase
}
export interface Report extends Command {
  reasonCode: Reason
  reasonDetail: string
}
export interface Recipient {
  mode: 'FLEET' | 'INDEPENDENT'
  driverId: string
  vehicleId: string
  providerId?: string
}
export interface ResolutionBase extends Command {
  reason: string
  occurredAt: string
  confirmationMethod: 'PHONE'
}
export type Resolution = ResolutionBase &
  (
    | {
        type: 'RETURN_TO_ORIGIN'
        custodianConfirmed: true
        originConfirmed: true
        originContactLabel: string
        originContactRole: string
      }
    | {
        type: 'TRANSFER'
        recipient: Recipient
        releasingCustodianConfirmed: true
        receivingCustodianConfirmed: true
        atCurrentStageLocation: true
        recipientProviderAdminUserId?: string
        recipientProviderAdminConfirmed?: true
      }
    | {
        // Backend 1.18.0, «Comprar» only: the courier keeps the goods. No origin or transfer fields.
        type: 'RETRY_DELIVERY' | 'CLOSE_UNDELIVERED'
        custodianConfirmed: true
      }
  )
export type ResolutionType = Resolution['type']
export interface Candidate {
  driverId: string
  driverName: string
  vehicleId: string
  vehicleIdentifier: string
  providerId: string | null
  mode: 'FLEET' | 'INDEPENDENT'
}
export interface Incident {
  id: string
  dispatchId: string
  reportedAt: string
  reasonCode: string
  resolvedAt: string | null
}
export interface IncidentDetail {
  incident: Incident & {
    assignmentId: string
    chainId: string
    reportedByUserId: string
    reasonDetail: string
  }
  resolution: null | {
    id: string
    type: ResolutionType
    reason: string
    actorUserId: string
    occurredAt: string
    recordedAt: string
    fromAssignmentId: string
    toAssignmentId: string | null
    confirmations: Resolution
  }
}
export type ResolutionAttempt =
  | { state: 'APPLIED'; resolutionId: string; canStartNewAttempt: false }
  | {
      state: 'PENDING_OR_UNKNOWN'
      resolutionId: null
      canStartNewAttempt: false
    }
  | {
      state: 'CLOSED_NO_EFFECTS'
      resolutionId: null
      canStartNewAttempt: boolean
    }

export interface DriverAttempt {
  state: 'APPLIED' | 'PENDING_OR_UNKNOWN' | 'CLOSED_NO_EFFECTS' | 'REJECTED'
  assignmentId: string
  operation: 'ADVANCE' | 'REPORT' | 'DELIVER' | 'COLLECT_SHIPPING'
  canStartNewAttempt: boolean
  code?: 'DELIVERY_CODE_MISMATCH' | 'DELIVERY_CODE_ATTEMPTS_BLOCKED'
  retryAfter?: number
}

export interface ProviderAdvanceAttempt {
  state: 'APPLIED' | 'PENDING_OR_UNKNOWN' | 'CLOSED_NO_EFFECTS'
  appliedRevision: number | null
  canStartNewAttempt: false
}

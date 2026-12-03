import type { VehicleType } from '../logistics/types'

// Mandaria Backend OpenAPI 1.8.0: delivery-assignments.dto.ts,
// delivery-assignments.responses.ts and assignment-policy.ts.
// COMPLETED (V1.11-A) is a successful close, not a cancellation: the delivery was confirmed.
export const assignmentStatuses = [
  'ACTIVE',
  'REASSIGNED',
  'CANCELLED',
  'COMPLETED',
  'RETURNED',
  'TRANSFERRED',
] as const
export type AssignmentStatus = (typeof assignmentStatuses)[number]
/** Historical reasons: the owner's reassign and cancel were retired (fleet contract 2.0.0). */
export type AssignmentEndReason =
  | 'DRIVER_UNAVAILABLE'
  | 'VEHICLE_ISSUE'
  | 'OPERATIONAL_CHANGE'
  | 'OTHER'
  | 'DELIVERY_CANCELLED'

export interface AssignmentDriver {
  id: string
  name: string
}
export interface AssignmentVehicle {
  id: string
  identifier: string
  type: VehicleType
}
export interface DeliveryAssignment {
  id: string
  dispatchId: string
  providerId: string
  status: AssignmentStatus
  driver: AssignmentDriver
  vehicle: AssignmentVehicle
  assignedAt: string
  assignedByUserId: string
  endedAt: string | null
  endedByUserId: string | null
  endReason: AssignmentEndReason | null
  endReasonDetail: string | null
}
export interface AdminDeliveryAssignment extends DeliveryAssignment {
  provider: { id: string; name: string; code: string } | null
}

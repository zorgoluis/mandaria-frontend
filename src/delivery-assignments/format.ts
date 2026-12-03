import { labels } from '../utils/format'
import type {
  AssignmentEndReason,
  AssignmentStatus,
  AssignmentVehicle,
} from './types'

export const assignmentStatusLabels: Record<AssignmentStatus, string> = {
  ACTIVE: 'Asignado',
  REASSIGNED: 'Reasignado',
  CANCELLED: 'Cancelado',
  COMPLETED: 'Entrega completada',
  RETURNED: 'Devuelto al origen',
  TRANSFERRED: 'Custodia transferida',
}
export const endReasonLabels: Record<AssignmentEndReason, string> = {
  DRIVER_UNAVAILABLE: 'Repartidor no disponible',
  VEHICLE_ISSUE: 'Problema con el vehículo',
  OPERATIONAL_CHANGE: 'Cambio operativo',
  DELIVERY_CANCELLED: 'El servicio fue cancelado',
  OTHER: 'Otro motivo',
}
export const vehicleLabel = (vehicle: AssignmentVehicle) =>
  `${vehicle.identifier} · ${labels[vehicle.type] ?? 'Vehículo'}`

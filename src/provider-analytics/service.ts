import { DRIVER_DELIVERIES_PAGE_SIZE } from '../driver-activity/service'
import { api } from '../services/api'
import { queryString } from '../services/query'

/** Backend 1.19.0, fleet contract 2.0.0: read-only figures of the owner's own fleet. */
export type Money = { currency: string; amount: string }
export interface AnalyticsRange {
  from: string
  to: string
}
interface Period extends AnalyticsRange {
  timeZone: string
  asOf: string
}
interface Counters {
  taken: number
  delivered: number
  released: number
  cancelled: number
  returned: number
  deliveryAmounts: Money[]
}
export interface FleetSummary extends Period, Counters {
  drivers: number
  credits: { consumed: number; refunded: number; balance: number | null }
  declaredCollections: (Money & { count: number })[]
  incidents: number
}
interface Listing<T> extends Period {
  total: number
  page: number
  pageSize: number
  items: T[]
}
export interface DriverFigures extends Counters {
  driverId: string
  name: string
  status: string
  /** false: no longer in the fleet, but worked for it in the period or before. */
  inFleet: boolean
  creditsConsumed: number
  creditsRefunded: number
  connectedSeconds: number
}
export interface DriverListing extends Listing<DriverFigures> {
  connectionHistorySince: string | null
}
export interface VehicleFigures {
  vehicleId: string
  identifier: string
  type: string
  status: string
  taken: number
  delivered: number
  released: number
  returned: number
  deliveryAmounts: Money[]
}
export type DeliveryResult =
  'IN_PROGRESS' | 'DELIVERED' | 'RELEASED' | 'CANCELLED' | 'RETURNED'
export interface DriverDelivery {
  assignmentId: string
  deliveryRequestPublicId: string | null
  takenAt: string
  endedAt: string | null
  deliveredAt: string | null
  /** Known values are DeliveryResult; anything else is shown as received. */
  result: string
  zone: { id: string; name: string }
  vehicle: { id: string | null; identifier: string | null }
  deliveryAmount: Money | null
  creditsConsumed: number
  creditsRefunded: number
}
export interface DeliveryListing extends Listing<DriverDelivery> {
  driverId: string
}
export const PAGE_SIZE = 25
const read = <T>(
  route: string,
  providerId: string,
  range: AnalyticsRange,
  page?: number,
  signal?: AbortSignal,
  pageSize = PAGE_SIZE,
) =>
  api<T>(
    `/provider/analytics/${route}?${queryString({
      providerId,
      from: range.from,
      to: range.to,
      ...(page ? { page, pageSize } : {}),
    })}`,
    'GET',
    undefined,
    signal,
  )
export const analytics = {
  summary: (providerId: string, range: AnalyticsRange, signal?: AbortSignal) =>
    read<FleetSummary>('summary', providerId, range, undefined, signal),
  drivers: (
    providerId: string,
    range: AnalyticsRange,
    page: number,
    signal?: AbortSignal,
  ) => read<DriverListing>('drivers', providerId, range, page, signal),
  vehicles: (
    providerId: string,
    range: AnalyticsRange,
    page: number,
    signal?: AbortSignal,
  ) =>
    read<Listing<VehicleFigures>>('vehicles', providerId, range, page, signal),
  deliveries: (
    providerId: string,
    driverId: string,
    range: AnalyticsRange,
    page: number,
    signal?: AbortSignal,
  ) =>
    read<DeliveryListing>(
      `drivers/${encodeURIComponent(driverId)}/deliveries`,
      providerId,
      range,
      page,
      signal,
      DRIVER_DELIVERIES_PAGE_SIZE,
    ),
}

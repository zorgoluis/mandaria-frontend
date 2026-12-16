import type { DriverCategory } from '../driver-category/contract'
import type { DispatchSearch } from '../dispatch/search'
import type { CollectionInstructions } from '../collection-instructions/types'
import type { ExecutionFields } from '../execution/types'
import type {
  GoodsPaymentMode,
  PackageCategory,
} from '../delivery-requests/types'
import type { Money } from '../dispatch/types'
import type { ServiceType } from '../pricing/types'
import type { VehicleType } from '../logistics/types'
import type {
  IndependentStatus,
  IndependentVehicle,
} from '../independent-drivers/types'

// Mandaria Backend OpenAPI 1.9.0: driver self, driver vehicles and driver dispatches.
export const releaseReasons = [
  'VEHICLE_ISSUE',
  'PERSONAL_EMERGENCY',
  'CANNOT_COMPLETE',
  'OPERATIONAL_ISSUE',
  'OTHER',
] as const
export type ReleaseReason = (typeof releaseReasons)[number]
export const REASON_DETAIL_MIN = 3
export const REASON_DETAIL_MAX = 500

/** The independent capability as the driver sees it on their own account. */
export interface DriverSelfIndependent {
  id: string
  status: IndependentStatus
  approvedAt: string | null
  suspendedAt: string | null
  reason: string | null
  /** Server hint. Each offer is revalidated before assignment. */
  canTakeServices: boolean
}
export interface DriverSelf {
  driverCategory?: DriverCategory
  id: string
  name: string
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED'
  availability: 'OFFLINE' | 'AVAILABLE' | 'BUSY'
  provider: { id: string; name: string; code: string; status: string } | null
  verification?: {
    identityStatus: string
    policyVersion: string
    environment: string
    canAdmitIdentity: boolean
    blockingReasons: string[]
  }
  currentAssignment: unknown | null
  /**
   * The ACTIVE delivery assignment in either model. V1.13-D adds collection instructions;
   * timestamps still come from the dispatch assignment.
   */
  activeDeliveryAssignments?: Array<
    NonNullable<DriverSelf['activeDeliveryAssignment']>
  >
  activeDeliveryAssignment:
    | (ExecutionFields & {
        shippingPayment?: import('../shipping/Payment').ShippingPayment | null
        collectionInstructions?: CollectionInstructions
        id: string
        mode: 'FLEET' | 'INDEPENDENT'
        reference?: string
        vehicleId?: string
        dispatchId: string
      })
    | null
  independent: DriverSelfIndependent | null
}

export interface DriverStop {
  address: string
  latitude: number
  longitude: number
  /** OWNER only, once the service is taken. */
  contactName?: string
  contactPhone?: string
  instructions?: string | null
}
export interface DriverPackage {
  category: PackageCategory
  quantity: number
  weightKg: number | null
  isFragile: boolean
  description?: string
  handlingInstructions?: string | null
}
export interface DriverService {
  route: { distanceMeters: number; durationSeconds: number }
  pickup: DriverStop
  dropoff: DriverStop
  packages: DriverPackage[]
  /** OWNER only. */
  deliveryRequestPublicId?: string
}
/** Every amount here is Money; delivery fee and goods value are never mixed. */
export interface DriverPaymentContext {
  deliveryFee: Money
  goodsValue: Money | null
  goodsPaymentMode: GoodsPaymentMode | null
  driverAdvancesGoods: boolean
  driverAdvanceAmount: Money | null
}
export interface DriverAssignment {
  id: string
  mode: 'FLEET' | 'INDEPENDENT'
  assignedAt: string
  vehicle: { id: string; identifier: string; type: VehicleType }
}
export interface DriverDispatch extends ExecutionFields {
  search?: DispatchSearch
  collectionInstructions?: CollectionInstructions
  id: string
  status:
    'OPEN' | 'CLAIMED' | 'EXPIRED' | 'CANCELLED' | 'DELIVERED' | 'RETURNED'
  /** OFFER: I can take it. OWNER: I took it, so contacts and instructions appear. */
  access: 'OWNER' | 'OFFER'
  serviceType: ServiceType
  serviceZone: { code: string; name: string }
  openedAt: string
  expiresAt: string
  takenByMe: boolean
  claimedAt: string | null
  cancelledAt: string | null
  /** V1.11: when I confirmed the delivery. null unless DELIVERED and the service is mine. */
  deliveredAt: string | null
  assignment: DriverAssignment | null
  service: DriverService
  paymentContext: DriverPaymentContext
  /**
   * V1.10: Mandaria credits this service costs me, frozen when the Dispatch opened. Credits are
   * not money and never mix with paymentContext. null = opened before credit snapshots existed:
   * no cost was recorded, which is not zero.
   */
  creditCost: number | null
}
export type DriverVehicle = IndependentVehicle

import { fleet } from '../fleet/service'
import { fleetContext } from './fleet-fixture'
vi.mock('../fleet/service', () => ({ fleet: { context: vi.fn() } }))
import { executionApi } from '../execution/service'
import { detailFixture } from './execution-fixture'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { App } from '../app/App'
import { AuthContext } from '../auth/context'
import { FeedbackProvider } from '../components/Feedback'
import { queryClient } from '../services/query'
import { normalizeError } from '../services/errors'
import { providers } from '../providers/service'
import { driverPortal } from '../driver-portal/service'
import { myDriverCredits, myProviderCredits } from '../credits/service'
import { dispatchStatusLabels } from '../dispatch/format'
import { assignmentStatusLabels } from '../delivery-assignments/format'
import { legacyProjection } from '../dispatch/rules'
import type {
  DriverDispatch,
  DriverSelf,
  DriverVehicle,
} from '../driver-portal/types'
import type { CreditAccount } from '../credits/types'
import type { Role } from '../types/api'

vi.mock('../dispatch/service', () => ({
  adminDispatches: { list: vi.fn(), get: vi.fn() },
}))
vi.mock('../delivery-assignments/service', () => ({
  adminAssignments: { history: vi.fn() },
}))
vi.mock('../providers/service', () => ({
  providers: {
    list: vi.fn(),
    get: vi.fn(),
    profiles: vi.fn(),
    profile: vi.fn(),
  },
}))
vi.mock('../driver-portal/service', () => ({
  driverPortal: {
    me: vi.fn(),
    vehicles: vi.fn(),
    available: vi.fn(),
    get: vi.fn(),
    take: vi.fn(),
    release: vi.fn(),
    deliver: vi.fn(),
  },
}))
vi.mock('../independent-drivers/service', () => ({
  independentDrivers: {
    list: vi.fn(),
    get: vi.fn(),
    enable: vi.fn(),
    suspend: vi.fn(),
    reject: vi.fn(),
    vehicles: vi.fn(),
    addVehicle: vi.fn(),
    updateVehicle: vi.fn(),
  },
}))
vi.mock('../credits/service', () => ({
  providerCreditsAdmin: { account: vi.fn(), ledger: vi.fn() },
  independentCreditsAdmin: {
    account: vi.fn(),
    ledger: vi.fn(),
    recharge: vi.fn(),
    adjustment: vi.fn(),
  },
  myProviderCredits: { account: vi.fn(), ledger: vi.fn() },
  myDriverCredits: { account: vi.fn(), ledger: vi.fn() },
  movementKey: () => 'test-key',
}))

const stamp = '2026-09-23T12:00:00Z'
const DELIVERED_AT = '2026-09-23T13:30:00Z'
const A = '11111111-1111-4111-8111-111111111111'
const DISPATCH = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3'
const DRIVER_ID = 'c0000000-0000-4000-8000-000000000001'
const MOTO = 'd0000000-0000-4000-8000-000000000003'
const page = <T,>(items: T[]) => ({
  items,
  total: items.length,
  totalPages: Math.max(1, Math.ceil(items.length / 20)),
  page: 1,
  pageSize: 20,
})
const account: CreditAccount = {
  id: 'account-1',
  ownerType: 'PROVIDER',
  providerId: A,
  independentDriverProfileId: null,
  balance: 40,
  createdAt: stamp,
  updatedAt: stamp,
}
const emptyLedger = {
  items: [],
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0,
}

const profile = (id: string, name: string) => ({
  id,
  name,
  code: name.toUpperCase().replace(/\W/g, '_'),
  type: 'FLEET' as const,
  status: 'ACTIVE' as const,
  membershipRole: 'OWNER' as const,
  limits: { maxDrivers: 10, maxVehicles: 10 },
})

const vehicle: DriverVehicle = {
  id: MOTO,
  independentDriverProfileId: 'profile-1',
  identifier: 'MOTO-IND-1',
  type: 'MOTORCYCLE',
  status: 'ACTIVE',
  brand: 'Italika',
  model: 'FT150',
  year: 2023,
  color: null,
  plate: null,
  createdAt: stamp,
  updatedAt: stamp,
}
function me(over: Partial<DriverSelf> = {}): DriverSelf {
  return {
    driverCategory: {
      contractVersion: '1.0.0',
      categoryRevision: '1',
      category: 'INDEPENDENT',
      providerId: null,
      independentMembershipState: 'CURRENT',
      independentApprovalStatus: 'APPROVED',
      resolutionRequired: false,
    },
    id: DRIVER_ID,
    name: 'Carlos',
    status: 'ACTIVE',
    availability: 'AVAILABLE',
    provider: { id: A, name: 'Rápidos', code: 'RAPIDOS', status: 'ACTIVE' },
    currentAssignment: null,
    activeDeliveryAssignment: {
      id: 'assignment-1',
      mode: 'INDEPENDENT',
      trackingMode: 'LEGACY',
      dispatchId: DISPATCH,
    },
    independent: {
      id: 'profile-1',
      status: 'APPROVED',
      approvedAt: stamp,
      suspendedAt: null,
      reason: null,
      canTakeServices: false,
    },
    ...over,
  }
}
function driverDispatch(over: Partial<DriverDispatch> = {}): DriverDispatch {
  return {
    id: DISPATCH,
    trackingMode: 'LEGACY',
    deliveryConfirmation: { policy: 'NOT_REQUIRED', method: null },
    status: 'CLAIMED',
    access: 'OWNER',
    serviceType: 'LOCAL_DELIVERY',
    serviceZone: { code: 'OCOZO', name: 'Ocozocoautla' },
    openedAt: stamp,
    expiresAt: stamp,
    takenByMe: true,
    claimedAt: stamp,
    cancelledAt: null,
    deliveredAt: null,
    assignment: {
      id: 'assignment-1',
      mode: 'INDEPENDENT',
      assignedAt: stamp,
      vehicle: { id: MOTO, identifier: 'MOTO-IND-1', type: 'MOTORCYCLE' },
    },
    service: {
      route: { distanceMeters: 4300, durationSeconds: 720 },
      pickup: {
        address: 'El Fogón',
        latitude: 16.76,
        longitude: -93.37,
        contactName: 'Cocina El Fogón',
        contactPhone: '+52 961 000 0001',
        instructions: null,
      },
      dropoff: {
        address: 'Barrio San Ramón',
        latitude: 16.77,
        longitude: -93.38,
      },
      packages: [
        { category: 'FOOD', quantity: 1, weightKg: null, isFragile: false },
      ],
      deliveryRequestPublicId: 'MDR-000500',
    },
    paymentContext: {
      deliveryFee: { amount: '60.00', currency: 'MXN' },
      goodsValue: { amount: '800.00', currency: 'MXN' },
      goodsPaymentMode: 'PREPAID',
      driverAdvancesGoods: false,
      driverAdvanceAmount: null,
    },
    creditCost: 7,
    ...over,
  }
}

function mount(path: string, role: Role = 'PROVIDER_ADMIN') {
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <AuthContext.Provider
          value={{
            user: {
              id: 'user-1',
              email: 'someone@example.test',
              role,
              active: true,
              emailVerifiedAt: null,
              createdAt: stamp,
              updatedAt: stamp,
            },
            loading: false,
            expired: false,
            error: null,
            login: vi.fn(),
            logout: vi.fn(),
            restore: vi.fn(),
          }}
        >
          <FeedbackProvider>
            <App />
          </FeedbackProvider>
        </AuthContext.Provider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}
const dialog = () => within(screen.getByRole('dialog'))
const deliverButton = () =>
  screen.findByRole('button', { name: 'MARCAR COMO ENTREGADO' })

beforeEach(() => {
  queryClient.clear()
  vi.resetAllMocks()
  vi.mocked(fleet.context).mockResolvedValue(fleetContext())
  vi.mocked(providers.profiles).mockResolvedValue(page([profile(A, 'Rápidos')]))
  vi.mocked(providers.profile).mockResolvedValue(profile(A, 'Rápidos'))
  vi.mocked(myProviderCredits.account).mockResolvedValue(account)
  vi.mocked(myProviderCredits.ledger).mockResolvedValue(emptyLedger)
  vi.mocked(myDriverCredits.account).mockResolvedValue({
    ...account,
    ownerType: 'INDEPENDENT_DRIVER',
    providerId: null,
    independentDriverProfileId: 'profile-1',
  })
  vi.mocked(myDriverCredits.ledger).mockResolvedValue(emptyLedger)
  vi.mocked(driverPortal.me).mockResolvedValue(me())
  vi.mocked(driverPortal.get).mockResolvedValue(driverDispatch())
  vi.mocked(driverPortal.vehicles).mockResolvedValue([vehicle])
  vi.mocked(driverPortal.available).mockResolvedValue(page([]))
  vi.mocked(driverPortal.deliver).mockResolvedValue(
    driverDispatch({ status: 'DELIVERED', deliveredAt: DELIVERED_AT }),
  )
})

describe('independent driver completion', () => {
  const portal = '/driver/my-service'
  it.each([undefined, { policy: 'REQUIRED', method: null }] as const)(
    'keeps legacy completion unavailable for confirmation metadata %j',
    async (deliveryConfirmation) => {
      vi.mocked(driverPortal.get).mockResolvedValue(
        driverDispatch({ deliveryConfirmation }),
      )
      mount(portal, 'DRIVER')
      await screen.findByText('Cocina El Fogón')
      expect(
        screen.queryByRole('button', { name: 'MARCAR COMO ENTREGADO' }),
      ).toBeNull()
      expect(driverPortal.deliver).not.toHaveBeenCalled()
    },
  )
  it('offers the completion on my service and confirms it with a dialog', async () => {
    mount(portal, 'DRIVER')
    const user = userEvent.setup()
    await user.click(await deliverButton())
    const modal = dialog()
    expect(
      screen.getByRole('dialog', { name: '¿Confirmar entrega?' }),
    ).toBeInTheDocument()
    expect(
      modal.getByText('Confirma que realizaste la entrega al destino.'),
    ).toBeInTheDocument()
    expect(modal.getByRole('note')).toHaveTextContent(
      'Esta acción no se puede deshacer.',
    )
    expect(modal.getByText('El Fogón')).toBeInTheDocument()
    // Freed after the delivery: the portal reads its own state back from the backend.
    vi.mocked(driverPortal.me).mockResolvedValue(
      me({
        activeDeliveryAssignment: null,
        independent: {
          id: 'profile-1',
          status: 'APPROVED',
          approvedAt: stamp,
          suspendedAt: null,
          reason: null,
          canTakeServices: true,
        },
      }),
    )
    await user.click(modal.getByRole('button', { name: 'Confirmar entrega' }))
    await waitFor(() =>
      expect(driverPortal.deliver).toHaveBeenCalledWith(DISPATCH),
    )
    await waitFor(() =>
      expect(vi.mocked(driverPortal.me).mock.calls.length).toBeGreaterThan(1),
    )
    expect(
      await screen.findByRole('heading', { name: 'Servicios disponibles' }),
    ).toBeInTheDocument()
  })
  it('sends no body and no driver identity', async () => {
    mount(portal, 'DRIVER')
    const user = userEvent.setup()
    await user.click(await deliverButton())
    await user.click(
      dialog().getByRole('button', { name: 'Confirmar entrega' }),
    )
    await waitFor(() => expect(driverPortal.deliver).toHaveBeenCalled())
    expect(vi.mocked(driverPortal.deliver).mock.calls[0]).toEqual([DISPATCH])
  })
  it('cancelling the dialog calls no mutation', async () => {
    mount(portal, 'DRIVER')
    const user = userEvent.setup()
    await user.click(await deliverButton())
    await user.click(dialog().getByRole('button', { name: 'Cancelar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(driverPortal.deliver).not.toHaveBeenCalled()
  })
  it('a fast double click sends a single request', async () => {
    let resolve: ((value: DriverDispatch) => void) | undefined
    vi.mocked(driverPortal.deliver).mockReturnValue(
      new Promise<DriverDispatch>((r) => {
        resolve = r
      }),
    )
    mount(portal, 'DRIVER')
    const user = userEvent.setup()
    await user.click(await deliverButton())
    const confirm = dialog().getByRole('button', { name: 'Confirmar entrega' })
    await user.click(confirm)
    await user.click(confirm)
    expect(driverPortal.deliver).toHaveBeenCalledTimes(1)
    expect(confirm).toBeDisabled()
    resolve?.(driverDispatch({ status: 'DELIVERED' }))
  })
  it('represents no credit movement for the delivery', async () => {
    mount(portal, 'DRIVER')
    const user = userEvent.setup()
    await user.click(await deliverButton())
    expect(
      dialog().queryByText(/cr[ée]dito|SERVICE_AWARD|SERVICE_REFUND|saldo/i),
    ).toBeNull()
    await user.click(
      dialog().getByRole('button', { name: 'Confirmar entrega' }),
    )
    await waitFor(() => expect(driverPortal.deliver).toHaveBeenCalled())
    expect(myDriverCredits.ledger).not.toHaveBeenCalled()
  })
  it('shows a delivered service as delivered, with no completion action', async () => {
    vi.mocked(driverPortal.get).mockResolvedValue(
      driverDispatch({ status: 'DELIVERED', deliveredAt: DELIVERED_AT }),
    )
    mount(`/driver/services/${DISPATCH}`, 'DRIVER')
    await screen.findByRole('heading', { name: 'Cobro' })
    expect(
      screen.queryByRole('button', { name: 'MARCAR COMO ENTREGADO' }),
    ).toBeNull()
    expect(screen.queryByRole('button', { name: 'TOMAR SERVICIO' })).toBeNull()
  })
  it.each<Role>(['PROVIDER_ADMIN', 'SUPER_ADMIN'])(
    '%s never reaches the driver completion',
    async (role) => {
      mount(portal, role)
      expect(
        await screen.findByRole('heading', { name: 'Sin permisos' }),
      ).toBeInTheDocument()
      expect(driverPortal.deliver).not.toHaveBeenCalled()
      expect(
        screen.queryByRole('button', { name: 'MARCAR COMO ENTREGADO' }),
      ).toBeNull()
    },
  )
})

describe('status formatters and already-delivered handling', () => {
  it('labels DELIVERED and COMPLETED as successful closes', () => {
    expect(dispatchStatusLabels.DELIVERED).toBe('Entregado')
    expect(assignmentStatusLabels.COMPLETED).toBe('Entrega completada')
    // A completed assignment is never described as a cancellation.
    expect(assignmentStatusLabels.COMPLETED).not.toMatch(/cancel/i)
  })
  it('translates DISPATCH_DELIVERED for claim and take', () => {
    const error = normalizeError(409, {
      code: 'DISPATCH_DELIVERED',
      message: 'Dispatch was already delivered and is closed',
    })
    expect(error.message).toBe('Este servicio ya fue entregado.')
    expect(error.message).not.toMatch(/Dispatch|closed/)
  })
  it('translates the completion conflicts without technical text', () => {
    for (const [code, expected] of [
      [
        'DISPATCH_NOT_CLAIMED_BY_PROVIDER',
        /ya no está tomado por tu proveedor/i,
      ],
      ['DISPATCH_NOT_CLAIMED_BY_DRIVER', /ya no es tuyo/i],
      ['NO_ACTIVE_ASSIGNMENT', /no tiene una asignación vigente/i],
      ['DELIVERY_CONFLICT', /cambió mientras confirmabas la entrega/i],
    ] as const) {
      const error = normalizeError(409, { code, message: 'internal detail' })
      expect(error.message).toMatch(expected)
      expect(error.message).not.toMatch(/internal detail/)
    }
  })
})

it.each([
  { execution: null },
  { execution: {} },
  { collectionActionAllowed: false },
  { service: null },
  { service: {} },
  { assignment: undefined },
  { deliveredAt: undefined },
])(
  'incomplete or detailed projection cannot authorize legacy close: %j',
  (patch) => {
    expect(legacyProjection(driverDispatch())).toBe(true)
    expect(legacyProjection({ ...driverDispatch(), ...patch })).toBe(false)
  },
)
it('driver mismatched assignment cannot enable legacy completion', async () => {
  vi.mocked(driverPortal.get).mockResolvedValue(
    driverDispatch({
      assignment: { ...driverDispatch().assignment!, id: 'previous' },
    }),
  )
  mount('/driver/my-service', 'DRIVER')
  await screen.findByText('Servicio actual')
  expect(
    screen.queryByRole('button', { name: 'MARCAR COMO ENTREGADO' }),
  ).toBeNull()
  expect(driverPortal.deliver).not.toHaveBeenCalled()
})

it.each(['LEGACY', 'DETAILED', null, undefined] as const)(
  'independent explicit mode %s governs legacy close',
  async (trackingMode) => {
    vi.spyOn(executionApi, 'detail').mockResolvedValue(detailFixture)
    vi.mocked(driverPortal.get).mockResolvedValue(
      driverDispatch({ trackingMode }),
    )
    vi.mocked(driverPortal.me).mockResolvedValue(
      me({
        activeDeliveryAssignment: {
          ...me().activeDeliveryAssignment!,
          trackingMode,
        },
      }),
    )
    mount('/driver/my-service', 'DRIVER')
    await screen.findByText('Servicio actual')
    if (trackingMode === 'LEGACY') expect(await deliverButton()).toBeEnabled()
    else
      expect(
        screen.queryByRole('button', { name: 'MARCAR COMO ENTREGADO' }),
      ).toBeNull()
    expect(driverPortal.deliver).not.toHaveBeenCalled()
  },
)

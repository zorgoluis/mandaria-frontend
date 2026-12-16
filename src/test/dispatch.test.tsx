vi.mock('../integrations/service', () => ({
  integrations: { list: vi.fn(async () => []) },
}))
import { fleet } from '../fleet/service'
import { fleetContext } from './fleet-fixture'
vi.mock('../fleet/service', () => ({ fleet: { context: vi.fn() } }))
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { App } from '../app/App'
import { AuthContext } from '../auth/context'
import { FeedbackProvider } from '../components/Feedback'
import { queryClient } from '../services/query'
import { normalizeError } from '../services/errors'
import { adminDispatches } from '../dispatch/service'
import { providers } from '../providers/service'
import type { AdminDispatch } from '../dispatch/types'
import type { Role } from '../types/api'
import { deliveryRequests } from '../delivery-requests/service'
import type { DeliveryRequest } from '../delivery-requests/types'

// Fleet contract 2.0.0: the owner no longer claims, assigns, releases or delivers.
// Only the SUPER_ADMIN audit of dispatches remains on the web.
vi.mock('../dispatch/service', () => ({
  adminDispatches: { list: vi.fn(), get: vi.fn() },
}))
vi.mock('../delivery-requests/service', () => ({
  deliveryRequests: { list: vi.fn(), get: vi.fn(), cancel: vi.fn() },
}))
vi.mock('../providers/service', () => ({
  providers: {
    list: vi.fn(),
    get: vi.fn(),
    profiles: vi.fn(),
    profile: vi.fn(),
  },
}))

const stamp = '2026-09-16T12:00:00Z'
const A = '11111111-1111-4111-8111-111111111111'
const B = '22222222-2222-4222-8222-222222222222'
const page = <T,>(items: T[], total = items.length) => ({
  items,
  total,
  totalPages: Math.max(1, Math.ceil(total / 20)),
  page: 1,
  pageSize: 20,
})
const profile = (id: string, name: string) => ({
  id,
  name,
  code: name.toUpperCase().replace(/\W/g, '_'),
  type: 'FLEET' as const,
  status: 'ACTIVE' as const,
  membershipRole: 'OWNER' as const,
  limits: { maxDrivers: 10, maxVehicles: 10 },
})

function mount(path: string, role: Role = 'PROVIDER_ADMIN') {
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <AuthContext.Provider
          value={{
            user: {
              id: 'user-1',
              email: 'central@example.test',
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
beforeEach(() => {
  queryClient.clear()
  vi.resetAllMocks()
  vi.mocked(fleet.context).mockResolvedValue(fleetContext())
  vi.mocked(providers.profiles).mockResolvedValue(
    page([profile(A, 'Rápidos A')]),
  )
  vi.mocked(providers.profile).mockImplementation(async (id) => {
    if (id !== A)
      throw normalizeError(403, { message: 'Provider access denied' })
    return profile(A, 'Rápidos A')
  })
})

describe('roles and navigation', () => {
  it('PROVIDER_ADMIN has no owner services section; SUPER_ADMIN gets Despachos without claiming', async () => {
    mount('/dashboard', 'PROVIDER_ADMIN')
    const nav = within(
      screen.getByRole('navigation', { name: 'Navegación principal' }),
    )
    expect(nav.queryByRole('link', { name: 'Servicios' })).toBeNull()
    expect(nav.queryByRole('link', { name: 'Despachos' })).toBeNull()
    expect(document.querySelector('a[href="/services"]')).toBeNull()
    cleanup()
    vi.mocked(adminDispatches.list).mockResolvedValue(page([]))
    mount('/dispatches', 'SUPER_ADMIN')
    const adminNav = within(
      screen.getByRole('navigation', { name: 'Navegación principal' }),
    )
    expect(
      adminNav.getByRole('link', { name: 'Despachos' }),
    ).toBeInTheDocument()
    expect(adminNav.queryByRole('link', { name: 'Servicios' })).toBeNull()
    expect(await screen.findByText('No hay despachos.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /TOMAR|LIBERAR/i })).toBeNull()
  })
  it.each([
    '/services',
    '/services/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1?providerId=' + A,
  ])('the retired owner page %s no longer exists', (path) => {
    mount(path, 'PROVIDER_ADMIN')
    expect(
      screen.getByRole('heading', { name: 'Página no encontrada' }),
    ).toBeInTheDocument()
    expect(adminDispatches.list).not.toHaveBeenCalled()
    expect(adminDispatches.get).not.toHaveBeenCalled()
  })
  it.each([
    ['/dispatches', 'PROVIDER_ADMIN'],
    ['/dispatches', 'DRIVER'],
  ] as [string, Role][])(
    '%s is blocked for %s without API calls',
    (path, role) => {
      mount(path, role)
      expect(
        screen.getByRole('heading', { name: 'Sin permisos' }),
      ).toBeInTheDocument()
      expect(adminDispatches.list).not.toHaveBeenCalled()
    },
  )
})

describe('SUPER_ADMIN audit', () => {
  const audit: AdminDispatch = {
    id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
    status: 'CANCELLED',
    openedAt: stamp,
    expiresAt: stamp,
    claimedByProviderId: A,
    claimedAt: stamp,
    expiredAt: null,
    cancelledAt: stamp,
    cancellationReason: 'DELIVERY_REQUEST_CANCELLED',
    deliveredAt: null,
    deliveredByUserId: null,
    createdAt: stamp,
    updatedAt: stamp,
    deliveryRequest: {
      publicId: 'MDR-000901',
      status: 'CANCELLED',
      integrationClientId: 'x',
    },
    deliveryQuote: {
      publicId: 'MQ-000901',
      serviceType: 'LOCAL_DELIVERY',
      serviceZone: { id: 'z', name: 'Ocozocoautla', code: 'OCO' },
      amount: '50.00',
      currency: 'MXN',
    },
    noProviderAvailable: false,
    candidates: [
      {
        provider: { id: A, name: 'Rápidos A', code: 'A' },
        status: 'CLAIMED',
        offeredAt: stamp,
        claimedAt: stamp,
        releasedAt: null,
        releaseReason: null,
      },
      {
        provider: { id: B, name: 'Mandados B', code: 'B' },
        status: 'RELEASED',
        offeredAt: stamp,
        claimedAt: stamp,
        releasedAt: stamp,
        releaseReason: 'Sin repartidor disponible',
      },
    ],
    goods: {
      paymentMode: 'PREPAID',
      value: '120.00',
      currency: 'MXN',
      driverAdvancesGoods: false,
      driverAdvanceAmount: null,
    },
    creditSnapshots: [],
    legacyWithoutCreditSnapshots: true,
  }
  it('shows intermediate search on admin detail without promising final expiration', async () => {
    vi.mocked(adminDispatches.get).mockResolvedValue({
      ...audit,
      status: 'OPEN',
      noProviderAvailable: true,
      search: {
        state: 'RETRY_PENDING',
        attempt: 4,
        maxAttempts: 5,
        windowExpiresAt: stamp,
        stoppedReason: null,
      },
    })
    mount('/dispatches/' + audit.id, 'SUPER_ADMIN')
    expect(
      await screen.findByText(
        /Esperando reintento automático — intento 4 de 5/,
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Expirará al vencer/)).toBeNull()
    expect(screen.queryByRole('button', { name: /TOMAR|LIBERAR/ })).toBeNull()
  })
  it('shows exhausted search in the admin request-filtered list', async () => {
    vi.mocked(adminDispatches.list).mockResolvedValue(
      page([
        {
          ...audit,
          status: 'EXPIRED',
          search: {
            state: 'EXHAUSTED',
            attempt: 5,
            maxAttempts: 5,
            windowExpiresAt: stamp,
            stoppedReason: 'EXHAUSTED',
          },
        },
      ]),
    )
    mount('/dispatches?request=MDR-000901', 'SUPER_ADMIN')
    expect(
      await screen.findByText(/No se encontró ejecutor/),
    ).toBeInTheDocument()
    expect(adminDispatches.list).toHaveBeenCalledWith(
      expect.objectContaining({ deliveryRequestPublicId: 'MDR-000901' }),
      expect.any(AbortSignal),
    )
  })
  it('lists and filters dispatches read-only', async () => {
    vi.mocked(adminDispatches.list).mockResolvedValue(
      page([
        audit,
        {
          ...audit,
          id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2',
          status: 'OPEN',
          claimedByProviderId: null,
          noProviderAvailable: true,
        },
      ]),
    )
    mount('/dispatches', 'SUPER_ADMIN')
    const table = await screen.findByRole('table')
    expect(table).toHaveTextContent('MDR-000901')
    expect(table).toHaveTextContent('Rápidos A')
    expect(table).toHaveTextContent('Sin proveedor disponible')
    expect(table).toHaveTextContent('$50.00 MXN')
    await userEvent
      .setup()
      .selectOptions(
        screen.getByLabelText('Filtrar despachos por estado'),
        'CLAIMED',
      )
    await waitFor(() =>
      expect(
        vi.mocked(adminDispatches.list).mock.calls.at(-1)?.[0],
      ).toMatchObject({ status: 'CLAIMED', page: 1 }),
    )
    expect(screen.queryByRole('button', { name: /TOMAR|LIBERAR/ })).toBeNull()
  })
  const comprar: AdminDispatch = {
    ...audit,
    status: 'RETURNED',
    cancelledAt: null,
    cancellationReason: null,
    deliveryRequest: {
      publicId: 'MDR-000901',
      status: 'CANCELLED',
      integrationClientId: null,
    },
    goods: {
      paymentMode: 'COURIER_ADVANCE',
      value: '180.00',
      currency: 'MXN',
      driverAdvancesGoods: true,
      driverAdvanceAmount: '180.00',
    },
  }
  it('a returned «Comprar» is not listed as returned to the store', async () => {
    vi.mocked(adminDispatches.list).mockResolvedValue(
      page([comprar, { ...audit, status: 'RETURNED' }]),
    )
    mount('/dispatches', 'SUPER_ADMIN')
    const table = await screen.findByRole('table')
    expect(table).toHaveTextContent('Devuelto o no entregado')
    // B2B keeps its exact label.
    expect(table).toHaveTextContent('Devuelto al origen')
  })
  it.each([
    ['UNDELIVERED', 'No entregado'],
    ['RETURNED_TO_ORIGIN', 'Devuelto al origen'],
  ])(
    'the detail of a returned «Comprar» reads its request: %s',
    async (reason, label) => {
      vi.mocked(adminDispatches.get).mockResolvedValue(comprar)
      vi.mocked(deliveryRequests.get).mockResolvedValue({
        status: 'CANCELLED',
        cancellationReason: reason,
      } as DeliveryRequest)
      mount(`/dispatches/${comprar.id}`, 'SUPER_ADMIN')
      const summary = within(
        await screen.findByRole('region', { name: 'Resumen' }),
      )
      await waitFor(() =>
        expect(summary.getByText(label, { selector: '.badge' })),
      )
      expect(deliveryRequests.get).toHaveBeenCalledWith(
        'MDR-000901',
        expect.any(AbortSignal),
      )
    },
  )
  it('the detail of a B2B or non-returned dispatch never reads the request', async () => {
    vi.mocked(adminDispatches.get).mockResolvedValue({
      ...audit,
      status: 'RETURNED',
    })
    mount(`/dispatches/${audit.id}`, 'SUPER_ADMIN')
    await screen.findByRole('heading', { name: 'Despacho de MDR-000901' })
    expect(deliveryRequests.get).not.toHaveBeenCalled()
  })
  it('shows candidates, release reasons and a translated cancellation', async () => {
    vi.mocked(adminDispatches.get).mockResolvedValue(audit)
    mount(`/dispatches/${audit.id}`, 'SUPER_ADMIN')
    expect(
      await screen.findByRole('heading', { name: 'Despacho de MDR-000901' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('La solicitud de entrega fue cancelada.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Sin repartidor disponible')).toBeInTheDocument()
    const released = within(
      screen.getByRole('region', { name: /Candidatos/ }),
    ).getByRole('row', { name: /Mandados B/ })
    expect(released).toHaveTextContent('Liberado')
    expect(screen.getByText('Mercancía prepagada')).toBeInTheDocument()
    expect(screen.getByRole('main')).not.toHaveTextContent(
      'DELIVERY_REQUEST_CANCELLED',
    )
    expect(screen.queryByRole('button', { name: /TOMAR|LIBERAR/ })).toBeNull()
  })
})

it('filters dispatches by origin and resets paging without mixing sources', async () => {
  vi.mocked(adminDispatches.list).mockResolvedValue(page([]))
  mount('/dispatches?page=3', 'SUPER_ADMIN')
  const user = userEvent.setup()
  const select = await screen.findByLabelText('Filtrar por origen')
  await user.selectOptions(select, 'Mandaria')
  await waitFor(() =>
    expect(
      vi.mocked(adminDispatches.list).mock.calls.at(-1)?.[0],
    ).toMatchObject({
      page: 1,
      origin: 'MANDARIA',
      integrationClientId: undefined,
    }),
  )
  await user.selectOptions(select, 'Coita Eats')
  await waitFor(() =>
    expect(
      vi.mocked(adminDispatches.list).mock.calls.at(-1)?.[0],
    ).toMatchObject({
      page: 1,
      origin: 'COITA_EATS',
      integrationClientId: undefined,
    }),
  )
  await user.selectOptions(select, 'Todos los orígenes')
  await waitFor(() =>
    expect(
      vi.mocked(adminDispatches.list).mock.calls.at(-1)?.[0],
    ).toMatchObject({
      page: 1,
      origin: undefined,
      integrationClientId: undefined,
    }),
  )
})

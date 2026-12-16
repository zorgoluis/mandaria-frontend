import { beforeEach, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthContext } from '../auth/context'
import { FeedbackProvider } from '../components/Feedback'
import { ProviderAnalyticsPage } from '../provider-analytics/page'
import { analytics } from '../provider-analytics/service'
import { providers } from '../providers/service'
import { normalizeError } from '../services/errors'
import type { Role } from '../types/api'

vi.mock('../providers/service', () => ({
  providers: {
    list: vi.fn(),
    profiles: vi.fn(),
    get: vi.fn(),
    profile: vi.fn(),
  },
}))
vi.mock('../provider-analytics/service', async (original) => ({
  ...(await original<typeof import('../provider-analytics/service')>()),
  analytics: {
    summary: vi.fn(),
    drivers: vi.fn(),
    vehicles: vi.fn(),
    deliveries: vi.fn(),
  },
}))
const stamp = '2026-12-01T18:00:00.000Z'
const PROVIDER = '11111111-1111-4111-8111-111111111111'
const period = {
  from: '2026-11-03',
  to: '2026-12-02',
  timeZone: 'America/Mexico_City',
  asOf: stamp,
}
const provider = {
  id: PROVIDER,
  name: 'Flotilla sintética',
  code: 'FS',
  type: 'FLEET' as const,
  status: 'ACTIVE' as const,
  maxDrivers: 10,
  maxVehicles: 10,
  createdAt: stamp,
  updatedAt: stamp,
  membershipRole: 'OWNER' as const,
  limits: { maxDrivers: 10, maxVehicles: 10 },
}
const counters = {
  taken: 3,
  delivered: 2,
  released: 1,
  cancelled: 0,
  returned: 0,
  deliveryAmounts: [{ currency: 'MXN', amount: '120.00' }],
}
const driver = {
  ...counters,
  driverId: 'd1',
  name: 'Carlos de prueba',
  status: 'ACTIVE',
  inFleet: true,
  creditsConsumed: 6,
  creditsRefunded: 2,
  connectedSeconds: 5400,
}
const listing = <T,>(items: T[]) => ({
  ...period,
  total: items.length,
  page: 1,
  pageSize: 25,
  items,
})
function mount(role: Role = 'PROVIDER_ADMIN') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })
  return render(
    <QueryClientProvider client={client}>
      <AuthContext.Provider
        value={{
          user: {
            id: '33333333-3333-4333-8333-333333333333',
            email: 'owner@example.test',
            role,
            active: true,
            emailVerifiedAt: stamp,
            createdAt: '',
            updatedAt: '',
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
          <MemoryRouter
            initialEntries={[`/provider/analytics?providerId=${PROVIDER}`]}
          >
            <ProviderAnalyticsPage />
          </MemoryRouter>
        </FeedbackProvider>
      </AuthContext.Provider>
    </QueryClientProvider>,
  )
}
beforeEach(() => {
  vi.resetAllMocks()
  const page = {
    items: [provider],
    total: 1,
    totalPages: 1,
    page: 1,
    pageSize: 20,
  }
  vi.mocked(providers.profiles).mockResolvedValue(page)
  vi.mocked(providers.profile).mockResolvedValue(provider)
  vi.mocked(providers.list).mockResolvedValue(page)
  vi.mocked(providers.get).mockResolvedValue(provider)
  vi.mocked(analytics.summary).mockResolvedValue({
    ...period,
    ...counters,
    drivers: 2,
    credits: { consumed: 6, refunded: 2, balance: 40 },
    declaredCollections: [{ currency: 'MXN', amount: '60.00', count: 1 }],
    incidents: 1,
  })
  vi.mocked(analytics.drivers).mockResolvedValue({
    ...listing([
      driver,
      {
        ...driver,
        driverId: 'd2',
        name: 'Pedro que salió',
        inFleet: false,
        delivered: 0,
        deliveryAmounts: [],
      },
    ]),
    connectionHistorySince: '2026-11-20T06:00:00.000Z',
  })
  vi.mocked(analytics.vehicles).mockResolvedValue(
    listing([
      {
        vehicleId: 'v1',
        identifier: 'MOTO-01',
        type: 'MOTORCYCLE',
        status: 'INACTIVE',
        taken: 3,
        delivered: 2,
        released: 1,
        returned: 0,
        deliveryAmounts: [{ currency: 'MXN', amount: '120.00' }],
      },
    ]),
  )
  vi.mocked(analytics.deliveries).mockResolvedValue({
    ...listing([
      {
        assignmentId: 'a1',
        deliveryRequestPublicId: 'MDR-000900',
        takenAt: stamp,
        endedAt: stamp,
        deliveredAt: stamp,
        result: 'DELIVERED',
        zone: { id: 'z', name: 'Zona sintética' },
        vehicle: { id: 'v1', identifier: 'MOTO-01' },
        deliveryAmount: { currency: 'MXN', amount: '60.00' },
        creditsConsumed: 2,
        creditsRefunded: 0,
      },
      {
        assignmentId: 'a2',
        deliveryRequestPublicId: null,
        takenAt: stamp,
        endedAt: stamp,
        deliveredAt: null,
        result: 'FUTURE_RESULT',
        zone: { id: 'z', name: 'Zona sintética' },
        vehicle: { id: null, identifier: null },
        deliveryAmount: null,
        creditsConsumed: 2,
        creditsRefunded: 2,
      },
    ]),
    driverId: 'd1',
  })
})
it('shows fleet totals, each driver and each unit of the owner', async () => {
  mount()
  expect(await screen.findByText('Carlos de prueba')).toBeInTheDocument()
  expect(screen.getByText('3 tomados por 2 conductores.')).toBeInTheDocument()
  expect(screen.getByText('2 devueltos · saldo actual 40.')).toBeInTheDocument()
  expect(
    screen.getByText(/No es una liquidación con tus conductores/),
  ).toBeInTheDocument()
  expect(
    screen.getByText('0 cancelados · 0 devueltos · 1 incidencias.'),
  ).toBeInTheDocument()
  // A driver that left keeps its history and is told apart.
  const left = screen.getByText('Pedro que salió').closest('tr')!
  expect(
    within(left).getByText('Ya no está en la flotilla'),
  ).toBeInTheDocument()
  expect(within(left).getByText('Sin importes')).toBeInTheDocument()
  expect(screen.getAllByText('1 h 30 min')).toHaveLength(2)
  expect(await screen.findByText('MOTO-01')).toBeInTheDocument()
  expect(analytics.summary).toHaveBeenCalledWith(
    PROVIDER,
    expect.objectContaining({ from: expect.any(String) }),
    expect.anything(),
  )
})
it('opens the trips of one driver without inventing results', async () => {
  mount()
  const actor = userEvent.setup()
  const row = (await screen.findByText('Carlos de prueba')).closest('tr')!
  await actor.click(within(row).getByRole('button', { name: 'Ver viajes' }))
  expect(await screen.findByText('MDR-000900')).toBeInTheDocument()
  expect(analytics.deliveries).toHaveBeenCalledWith(
    PROVIDER,
    'd1',
    expect.anything(),
    1,
    expect.anything(),
  )
  expect(screen.getByText('Entregado')).toBeInTheDocument()
  expect(screen.getByText('Otro resultado')).toBeInTheDocument()
  expect(screen.getByText('Sin folio')).toBeInTheDocument()
  expect(screen.getByText('No entregado')).toBeInTheDocument()
  await actor.click(screen.getByRole('button', { name: 'Cerrar' }))
  expect(screen.queryByText('MDR-000900')).not.toBeInTheDocument()
})
it('rejects an invalid period locally and applies a valid one', async () => {
  mount()
  const actor = userEvent.setup()
  await screen.findByText('Carlos de prueba')
  const from = screen.getByLabelText('Desde')
  const calls = vi.mocked(analytics.summary).mock.calls.length
  await actor.clear(from)
  await actor.type(from, '2024-01-01')
  await actor.click(screen.getByRole('button', { name: 'Consultar' }))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'máximo de un año calendario',
  )
  expect(analytics.summary).toHaveBeenCalledTimes(calls)
  const to = screen.getByLabelText('Hasta')
  await actor.clear(to)
  await actor.type(to, '2024-06-30')
  await actor.click(screen.getByRole('button', { name: 'Consultar' }))
  await waitFor(() =>
    expect(analytics.summary).toHaveBeenLastCalledWith(
      PROVIDER,
      { from: '2024-01-01', to: '2024-06-30' },
      expect.anything(),
    ),
  )
})
it('shows the server error of one section without hiding the others', async () => {
  vi.mocked(analytics.vehicles).mockRejectedValue(normalizeError(503, {}))
  mount()
  expect(await screen.findByText('Carlos de prueba')).toBeInTheDocument()
  expect(
    await screen.findByText(/no está disponible en este momento/),
  ).toBeInTheDocument()
})
it('does not call the owner routes for an administrator', async () => {
  mount('SUPER_ADMIN')
  expect(
    await screen.findByText(/El analítico de flotilla es del propietario/),
  ).toBeInTheDocument()
  expect(analytics.summary).not.toHaveBeenCalled()
})

it('paginates a fleet driver’s six trips in groups of five', async () => {
  const real = await vi.importActual<
    typeof import('../provider-analytics/service')
  >('../provider-analytics/service')
  vi.mocked(analytics.deliveries).mockImplementation(real.analytics.deliveries)
  const fetcher = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input) => {
      const params = new URL(String(input), 'http://localhost').searchParams
      const current = Number(params.get('page'))
      const size = Number(params.get('pageSize'))
      const rows = Array.from({ length: 6 }, (_, i) => ({
        assignmentId: String(i),
        deliveryRequestPublicId: 'MDR-00000' + (i + 1),
        takenAt: stamp,
        result: 'DELIVERED',
        zone: { name: 'Centro' },
        vehicle: { identifier: 'MOTO-01' },
        creditsConsumed: 1,
        creditsRefunded: 0,
      }))
      return Response.json({
        ...listing(rows.slice((current - 1) * size, current * size)),
        total: 6,
        pageSize: size,
        page: current,
        driverId: 'd1',
      })
    })
  try {
    mount()
    const user = userEvent.setup()
    const driverRow = (await screen.findByText('Carlos de prueba')).closest(
      'tr',
    )!
    await user.click(
      within(driverRow).getByRole('button', { name: 'Ver viajes' }),
    )
    expect(await screen.findByText('MDR-000005')).toBeVisible()
    expect(screen.queryByText('MDR-000006')).toBeNull()
    const panel = () =>
      within(screen.getByText(/6 registros · Página/).parentElement!)
    await user.click(panel().getByRole('button', { name: 'Siguiente' }))
    expect(await screen.findByText('MDR-000006')).toBeVisible()
    expect(screen.queryByText('MDR-000005')).toBeNull()
    expect(panel().getByRole('button', { name: 'Siguiente' })).toBeDisabled()
    await user.click(panel().getByRole('button', { name: 'Anterior' }))
    expect(await screen.findByText('MDR-000001')).toBeVisible()
  } finally {
    fetcher.mockRestore()
  }
})

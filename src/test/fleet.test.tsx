import { beforeEach, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AuthContext, type AuthState } from '../auth/context'
import { FeedbackProvider } from '../components/Feedback'
import { FleetGate } from '../fleet/gate'
import { FleetResourceScope } from '../fleet/resources'
import { FleetHistory } from '../fleet/pages'
import { allows } from '../fleet/permissions'
import { fleet } from '../fleet/service'
import { providers } from '../providers/service'
import { ApiError } from '../services/errors'
import { fleetContext, fleetPage, segment } from './fleet-fixture'
import type { FleetPage, OperationMode } from '../fleet/types'

it('resource management respects capabilities even in PAUSED', async () => {
  const context = fleetContext('PAUSED')
  context.capabilities.canManageResources = false
  vi.mocked(fleet.context).mockResolvedValue(context)
  render(
    wrap(
      <FleetResourceScope>
        {() => <button>Mutar recursos</button>}
      </FleetResourceScope>,
    ),
  )
  await screen.findByText(
    'Sin permiso para administrar recursos de esta flotilla.',
  )
  expect(
    screen.queryByRole('button', { name: 'Mutar recursos' }),
  ).not.toBeInTheDocument()
})
vi.mock('../fleet/service', () => ({
  fleet: {
    context: vi.fn(),
    services: vi.fn(),
  },
}))
vi.mock('../providers/service', () => ({
  providers: { profiles: vi.fn(), profile: vi.fn() },
}))
const identity = (id = 'owner'): AuthState => ({
  user: {
    id,
    email: 'owner@example.test',
    role: 'PROVIDER_ADMIN',
    active: true,
    emailVerifiedAt: null,
    createdAt: '',
    updatedAt: '',
  },
  loading: false,
  expired: false,
  error: null,
  login: vi.fn(),
  logout: vi.fn(),
  restore: vi.fn(),
})
let client: QueryClient
function wrap(children: ReactNode, actor = 'owner', path = '/') {
  return (
    <QueryClientProvider client={client}>
      <AuthContext.Provider value={identity(actor)}>
        <MemoryRouter initialEntries={[path]}>
          <FeedbackProvider>{children}</FeedbackProvider>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>
  )
}
beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  vi.resetAllMocks()
  vi.mocked(fleet.context).mockResolvedValue(fleetContext('DRIVER_TAKE'))
  vi.mocked(fleet.services).mockResolvedValue(fleetPage())
  const profile = {
    id: 'provider',
    name: 'Flotilla sintética',
    code: 'TEST',
    type: 'FLEET' as const,
    status: 'ACTIVE' as const,
    membershipRole: 'OWNER' as const,
    limits: { maxDrivers: 10, maxVehicles: 10 },
  }
  vi.mocked(providers.profiles).mockResolvedValue({
    items: [profile],
    page: 1,
    pageSize: 20,
    total: 1,
    totalPages: 1,
  })
  vi.mocked(providers.profile).mockResolvedValue(profile)
})
it.each([401, 403, 404, 500, 0])(
  'context failure %i never authorizes legacy or history',
  async (status) => {
    vi.mocked(fleet.context).mockRejectedValue(
      new ApiError(status, 'Contexto no disponible'),
    )
    render(
      wrap(
        <FleetGate providerId="provider">
          {() => <FleetHistory providerId="provider" />}
        </FleetGate>,
      ),
    )
    await screen.findByText('Contexto no disponible')
    expect(fleet.services).not.toHaveBeenCalled()
  },
)
it.each(['ADMIN_DISPATCH', 'DRAINING', 'UNKNOWN'])(
  'retired or unknown mode %s authorizes nothing even with true capabilities',
  (mode) => {
    const context = {
      ...fleetContext(),
      operationMode: mode,
    } as unknown as ReturnType<typeof fleetContext>
    expect(allows(context, 'canManageResources')).toBe(false)
    expect(allows(context, 'canObserveServices')).toBe(false)
  },
)
it.each(['DRIVER_TAKE', 'PAUSED'] as OperationMode[])(
  '%s respects every server capability and fails closed without context',
  (mode) => {
    const context = fleetContext(mode)
    for (const key of Object.keys(
      context.capabilities,
    ) as (keyof typeof context.capabilities)[]) {
      expect(allows(null, key)).toBe(false)
      context.capabilities[key] = false
      expect(allows(context, key)).toBe(false)
    }
  },
)
it('detail renders multiple own segments, null snapshots and no unexpected private fields', async () => {
  vi.mocked(fleet.services).mockResolvedValue(
    fleetPage([
      {
        ...segment,
        contact: 'SECRET-CONTACT',
        gps: 'SECRET-GPS',
      } as typeof segment,
      { ...segment, assignmentId: 'second', reference: 'SEGMENT-2' },
    ]),
  )
  render(wrap(<FleetHistory providerId="provider" dispatchId="dispatch" />))
  await screen.findByText('MDQ-SYNTHETIC')
  expect(screen.getByText('SEGMENT-2')).toBeInTheDocument()
  expect(screen.getAllByRole('article')).toHaveLength(2)
  expect(screen.queryByText(/SECRET/)).not.toBeInTheDocument()
  expect(screen.getAllByText('No disponible')).toHaveLength(4)
})
it('retains filters for cursor, deduplicates assignments and resets on changed filters', async () => {
  vi.mocked(fleet.services).mockImplementation(async (_p, filters, token) =>
    token
      ? fleetPage([
          segment,
          { ...segment, assignmentId: 'second', reference: 'SECOND' },
        ])
      : fleetPage(
          [
            {
              ...segment,
              reference: filters.status ? 'FILTERED' : segment.reference,
            },
          ],
          'signed-token',
        ),
  )
  render(wrap(<FleetHistory providerId="provider" />))
  await screen.findByText('MDQ-SYNTHETIC')
  fireEvent.change(screen.getByLabelText('Estado de asignación'), {
    target: { value: 'ACTIVE' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Aplicar filtros' }))
  await screen.findByText('FILTERED')
  expect(screen.queryByText('MDQ-SYNTHETIC')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Cargar más' }))
  await screen.findByText('SECOND')
  expect(screen.getAllByRole('article')).toHaveLength(2)
  expect(fleet.services).toHaveBeenLastCalledWith(
    'provider',
    { status: 'ACTIVE' },
    'signed-token',
    undefined,
    expect.any(AbortSignal),
  )
})
it.each([400, 410, 403, 404, 0])(
  'page failure %i hides earlier rows; refresh starts without a cursor',
  async (status) => {
    vi.mocked(fleet.services)
      .mockResolvedValueOnce(fleetPage([segment], 'token'))
      .mockRejectedValueOnce(new ApiError(status, 'Fallo de página'))
      .mockResolvedValue(fleetPage([]))
    render(wrap(<FleetHistory providerId="provider" />))
    await screen.findByText('MDQ-SYNTHETIC')
    fireEvent.click(screen.getByRole('button', { name: 'Cargar más' }))
    await screen.findByText('Fallo de página')
    expect(screen.queryByText('MDQ-SYNTHETIC')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Refrescar historial' }))
    await screen.findByText('Sin participaciones')
    expect(fleet.services).toHaveBeenLastCalledWith(
      'provider',
      {},
      undefined,
      undefined,
      expect.any(AbortSignal),
    )
  },
)
it('late responses from a prior provider or account never appear', async () => {
  let resolve!: (value: FleetPage) => void
  vi.mocked(fleet.services).mockImplementation((p) =>
    p === 'A'
      ? new Promise((r) => {
          resolve = r
        })
      : Promise.resolve(fleetPage([{ ...segment, reference: 'PROVIDER-B' }])),
  )
  const view = render(wrap(<FleetHistory providerId="A" />))
  await waitFor(() => expect(fleet.services).toHaveBeenCalled())
  view.rerender(wrap(<FleetHistory providerId="B" />, 'other-owner'))
  await screen.findByText('PROVIDER-B')
  await act(async () => resolve(fleetPage()))
  expect(screen.queryByText('MDQ-SYNTHETIC')).not.toBeInTheDocument()
  expect(
    client
      .getQueryCache()
      .getAll()
      .filter((q) => q.queryKey[0] === 'fleet')
      .every((q) => q.queryKey[1] === 'other-owner'),
  ).toBe(true)
})
it('the mode notice names the mode for people, without wire values or revisions', async () => {
  vi.mocked(fleet.context).mockResolvedValue(fleetContext('PAUSED'))
  render(
    wrap(<FleetGate providerId="provider">{() => <p>Contenido</p>}</FleetGate>),
  )
  await screen.findByText('Contenido')
  const notice = screen.getByText(/Modo de operación:/)
  expect(notice).toHaveTextContent('Modo de operación: En pausa')
  expect(notice).not.toHaveTextContent(/PAUSED|Revisión/)
})
it('membership revocation after context success removes private history and never falls back', async () => {
  render(
    wrap(
      <FleetGate providerId="provider">
        {() => <FleetHistory providerId="provider" />}
      </FleetGate>,
    ),
  )
  await screen.findByText('MDQ-SYNTHETIC')
  vi.mocked(fleet.context).mockRejectedValue(
    new ApiError(403, 'Membership revocada'),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Actualizar modo' }))
  await screen.findByText('Membership revocada')
  expect(screen.queryByText('MDQ-SYNTHETIC')).not.toBeInTheDocument()
  expect(
    client.getQueriesData({
      queryKey: ['fleet', 'owner', 'provider', 'services'],
    }),
  ).toEqual([])
})

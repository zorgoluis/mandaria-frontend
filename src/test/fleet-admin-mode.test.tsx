import { afterEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthContext, type AuthState } from '../auth/context'
import { FeedbackProvider } from '../components/Feedback'
import { FleetOperationModePanel } from '../fleet/admin-mode'
import type { AdminOperationMode } from '../fleet/types'

const provider = '11111111-1111-4111-8111-111111111111'
const state = (over: Partial<AdminOperationMode> = {}): AdminOperationMode => ({
  operationMode: 'PAUSED',
  revision: '9007199254740993',
  updatedAt: '2026-12-01T18:00:00.000Z',
  allowedModes: ['DRIVER_TAKE'],
  inProgress: { claimedDispatches: 0, activeAssignments: 0, openIncidents: 0 },
  ...over,
})
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status })
function mount(role = 'SUPER_ADMIN') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <AuthContext.Provider
        value={{ user: { id: 'user', role } } as unknown as AuthState}
      >
        <FeedbackProvider>
          <FleetOperationModePanel providerId={provider} />
        </FeedbackProvider>
      </AuthContext.Provider>
    </QueryClientProvider>,
  )
}
const calls = (fetch: { mock: { calls: unknown[][] } }, method: string) =>
  fetch.mock.calls.filter(
    (call) =>
      ((call[1] as RequestInit | undefined)?.method ?? 'GET') === method,
  )
afterEach(() => vi.restoreAllMocks())

it('shows the mode and only the transitions the server allows', async () => {
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async () => json(state()))
  mount()
  await screen.findByText('En pausa')
  expect(String(fetch.mock.calls[0][0])).toContain(
    `/admin/providers/${provider}/fleet-operation-mode`,
  )
  expect(
    screen.getByRole('button', { name: 'Activar toma directa' }),
  ).toBeInTheDocument()
  // The owner dispatch was retired: nothing offers to go back to it.
  expect(screen.queryByText(/despacho del dueño/)).not.toBeInTheDocument()
  expect(
    screen.queryByRole('button', { name: 'Pausar la flotilla' }),
  ).not.toBeInTheDocument()
  expect(screen.queryByText(/Hay trabajo en curso/)).not.toBeInTheDocument()
})

it('activates direct take with the exact revision after explaining the consequences', async () => {
  let current = state()
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (_url, init) => {
      if (init?.method === 'PUT') {
        current = state({
          operationMode: 'DRIVER_TAKE',
          revision: '9007199254740994',
          allowedModes: ['PAUSED'],
        })
        return json({
          operationMode: 'DRIVER_TAKE',
          revision: current.revision,
        })
      }
      return json(current)
    })
  mount()
  fireEvent.click(
    await screen.findByRole('button', { name: 'Activar toma directa' }),
  )
  const dialog = screen.getByRole('dialog')
  expect(dialog).toHaveTextContent('no se pueden deshacer')
  expect(calls(fetch, 'PUT')).toHaveLength(0)
  fireEvent.click(
    Array.from(dialog.querySelectorAll('button')).find(
      (button) => button.textContent === 'Activar toma directa',
    )!,
  )
  await screen.findByText('Los conductores toman por su cuenta')
  const [put] = calls(fetch, 'PUT')
  const body = JSON.parse(String((put[1] as RequestInit).body))
  expect(body).toEqual({
    requestId: expect.stringMatching(/^[0-9a-f-]{36}$/),
    expectedRevision: '9007199254740993',
    mode: 'DRIVER_TAKE',
  })
  await waitFor(() =>
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
  )
  expect(
    screen.getByRole('button', { name: 'Pausar la flotilla' }),
  ).toBeInTheDocument()
})

it('explains a refusal for work in progress and reloads the state', async () => {
  const busy = state({
    inProgress: {
      claimedDispatches: 1,
      activeAssignments: 2,
      openIncidents: 0,
    },
  })
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (_url, init) =>
      init?.method === 'PUT'
        ? json({ code: 'DRIVER_BUSY', message: 'DRIVER_BUSY' }, 409)
        : json(busy),
    )
  mount()
  await screen.findByText(/Hay trabajo en curso/)
  fireEvent.click(screen.getByRole('button', { name: 'Activar toma directa' }))
  const dialog = screen.getByRole('dialog')
  fireEvent.click(
    Array.from(dialog.querySelectorAll('button')).find(
      (button) => button.textContent === 'Activar toma directa',
    )!,
  )
  await screen.findByText(/servicios en curso, asignaciones activas/)
  expect(calls(fetch, 'PUT')).toHaveLength(1)
  await waitFor(() => expect(calls(fetch, 'GET').length).toBeGreaterThan(1))
})

it('pausing a fleet with work in progress is allowed and shows no reactivation notice', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    json(
      state({
        operationMode: 'DRIVER_TAKE',
        allowedModes: ['PAUSED'],
        inProgress: {
          claimedDispatches: 2,
          activeAssignments: 2,
          openIncidents: 1,
        },
      }),
    ),
  )
  mount()
  await screen.findByText('Los conductores toman por su cuenta')
  expect(
    screen.getByRole('button', { name: 'Pausar la flotilla' }),
  ).toBeEnabled()
  expect(screen.queryByText(/Hay trabajo en curso/)).not.toBeInTheDocument()
})

it('offers nothing for an unknown mode and stays out of the way of other roles', async () => {
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async () =>
      json(state({ operationMode: 'FUTURE' as never, allowedModes: [] })),
    )
  const view = mount()
  await screen.findByText(/Modo de operación desconocido/)
  expect(screen.queryByRole('button', { name: /toma directa/ })).toBeNull()
  view.unmount()
  fetch.mockClear()
  const other = mount('PROVIDER_ADMIN')
  expect(other.container).toBeEmptyDOMElement()
  expect(fetch).not.toHaveBeenCalled()
})

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { queryClient } from '../services/query'
import { AuthContext } from '../auth/context'
import { FeedbackProvider } from '../components/Feedback'
import { ExecutionProgress, ExecutionRecovery } from '../execution/components'
import { IncidentPage, ResolutionForm } from '../execution/incidents'
import { resetCommands } from '../execution/commands'
import { executionApi } from '../execution/service'
import { adminDispatches } from '../dispatch/service'
import {
  isDirectPurchase,
  notePurchaseRejection,
  resetPurchaseRules,
  resolutionOptions,
} from '../execution/purchase'
import { ApiError, normalizeError } from '../services/errors'
import type { AdminDispatch } from '../dispatch/types'
import {
  detailFixture,
  executionFixture,
  incidentFixture,
} from './execution-fixture'

vi.mock('../execution/service', async (original) => ({
  ...(await original<typeof import('../execution/service')>()),
  executionApi: {
    detail: vi.fn(),
    command: vi.fn(),
    incidents: vi.fn(),
    incident: vi.fn(),
    candidates: vi.fn(),
    attempt: vi.fn(),
  },
}))
vi.mock('../dispatch/service', async (original) => ({
  ...(await original<typeof import('../dispatch/service')>()),
  adminDispatches: { list: vi.fn(), get: vi.fn() },
}))
vi.mock('../providers/service', () => ({ providers: { members: vi.fn() } }))

const incidentExecution = {
  ...executionFixture,
  phase: 'AT_DROPOFF' as const,
  openIncidentId: 'incident',
  allowedActions: ['RESOLVE_INCIDENT'],
}
const purchase = { shippingAmount: '55.00', currency: 'MXN' }
const comprar = {
  id: 'dispatch',
  status: 'CLAIMED',
  deliveryRequest: {
    publicId: 'MDR-000900',
    status: 'CREATED',
    integrationClientId: null,
  },
  deliveryQuote: { amount: '55.00', currency: 'MXN' },
  goods: {
    paymentMode: 'COURIER_ADVANCE',
    value: '180.00',
    currency: 'MXN',
    driverAdvancesGoods: true,
    driverAdvanceAmount: '180.00',
  },
} as unknown as AdminDispatch

function mount(children: ReactNode, path = '/') {
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider
        value={{
          user: {
            id: 'admin',
            role: 'SUPER_ADMIN',
            email: 'synthetic@example.test',
            active: true,
            createdAt: '',
            updatedAt: '',
            emailVerifiedAt: null,
          },
          loading: false,
          expired: false,
          error: null,
          login: vi.fn(),
          logout: vi.fn(),
          restore: vi.fn(),
        }}
      >
        <MemoryRouter initialEntries={[path]}>
          <FeedbackProvider>
            <ExecutionRecovery />
            {children}
          </FeedbackProvider>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  )
}
const form = (withPurchase = true) =>
  mount(
    <ResolutionForm
      dispatchId="dispatch"
      incidentId="incident"
      execution={incidentExecution}
      purchase={withPurchase ? purchase : null}
      reportedAt="2026-11-30T15:00:00Z"
    />,
  )
const options = () =>
  Array.from(
    (screen.getByLabelText('Tipo de resolución') as HTMLSelectElement).options,
  ).map((o) => o.value)
function choose(type: string) {
  fireEvent.change(screen.getByLabelText('Tipo de resolución'), {
    target: { value: type },
  })
  fireEvent.change(screen.getByLabelText('Motivo de resolución'), {
    target: { value: 'El cliente no abrió; llamada confirmada' },
  })
  fireEvent.change(screen.getByLabelText('Fecha y hora física (hora local)'), {
    target: { value: '2026-11-30T12:00' },
  })
}
const submit = (name: string) =>
  fireEvent.submit(screen.getByRole('button', { name }).closest('form')!)

beforeEach(() => {
  queryClient.clear()
  localStorage.clear()
  resetCommands()
  resetPurchaseRules()
  vi.resetAllMocks()
  vi.mocked(executionApi.command).mockResolvedValue({})
  vi.mocked(executionApi.detail).mockResolvedValue({
    ...structuredClone(detailFixture),
    execution: incidentExecution,
  })
  vi.mocked(executionApi.incident).mockResolvedValue(incidentFixture)
  vi.mocked(adminDispatches.get).mockResolvedValue(comprar)
})

describe('purchase rules', () => {
  it('identifies a «Comprar» only from what the admin API returns', () => {
    expect(isDirectPurchase(comprar)).toBe(true)
    expect(
      isDirectPurchase({
        ...comprar,
        deliveryRequest: {
          ...comprar.deliveryRequest,
          integrationClientId: 'b2b',
        },
      }),
    ).toBe(false)
    expect(
      isDirectPurchase({
        ...comprar,
        goods: { ...comprar.goods!, paymentMode: 'PREPAID' },
      }),
    ).toBe(false)
    expect(isDirectPurchase({ ...comprar, goods: null })).toBe(false)
  })
  it('learns from 409 codes and the old backend validation, never from other 400s', () => {
    const none = {
      returnNotAllowed: false,
      purchaseUnavailable: false,
      retryClosed: false,
    }
    expect(resolutionOptions(false, none)).toEqual([
      'RETURN_TO_ORIGIN',
      'TRANSFER',
    ])
    expect(resolutionOptions(true, none)).toEqual([
      'RETURN_TO_ORIGIN',
      'TRANSFER',
      'RETRY_DELIVERY',
      'CLOSE_UNDELIVERED',
    ])
    expect(
      resolutionOptions(true, { ...none, returnNotAllowed: true }),
    ).toEqual(['TRANSFER', 'RETRY_DELIVERY', 'CLOSE_UNDELIVERED'])
    // A non-«Comprar» never hides the return, whatever was learned.
    expect(
      resolutionOptions(false, { ...none, returnNotAllowed: true }),
    ).toEqual(['RETURN_TO_ORIGIN', 'TRANSFER'])
    expect(resolutionOptions(true, { ...none, retryClosed: true })).toEqual([
      'RETURN_TO_ORIGIN',
      'TRANSFER',
      'CLOSE_UNDELIVERED',
    ])
    expect(
      resolutionOptions(true, { ...none, purchaseUnavailable: true }),
    ).toEqual(['RETURN_TO_ORIGIN', 'TRANSFER'])
  })
  it('translates every #64 error code without showing it raw', () => {
    for (const code of [
      'PURCHASE_RETURN_NOT_ALLOWED',
      'PURCHASE_RESOLUTION_NOT_APPLICABLE',
      'PURCHASE_RETRY_ALREADY_USED',
      'PURCHASE_RETRY_EXPIRED',
      'PURCHASE_CLOSE_TOO_EARLY',
    ]) {
      const error = normalizeError(409, { code, message: code })
      expect(error.code).toBe(code)
      expect(error.message).not.toContain(code)
      expect(error.message).not.toMatch(/conflicto con el estado actual/)
    }
  })
})

describe('ResolutionForm on a «Comprar»', () => {
  it('without a «Comprar» offers only the original two resolutions', () => {
    form(false)
    expect(options()).toEqual(['RETURN_TO_ORIGIN', 'TRANSFER'])
  })
  it('RETRY_DELIVERY requires the customer request, shows the retry fee and sends no origin or transfer fields', async () => {
    form()
    expect(options()).toEqual([
      'RETURN_TO_ORIGIN',
      'TRANSFER',
      'RETRY_DELIVERY',
      'CLOSE_UNDELIVERED',
    ])
    choose('RETRY_DELIVERY')
    expect(screen.getByText(/Sólo si el cliente lo pide/)).toBeInTheDocument()
    expect(screen.getByText(/1 día después de la primera incidencia/))
    expect(screen.getByText('55.00 MXN')).toBeInTheDocument()
    expect(screen.getByText(/«Segunda vuelta»/)).toBeInTheDocument()
    const checks = screen.getAllByRole('checkbox')
    expect(checks).toHaveLength(2)
    fireEvent.click(screen.getByLabelText(/conserva la compra/))
    submit('Registrar segunda vuelta')
    // The customer request is required: nothing is sent without it.
    await screen.findByText(/Confirma explícitamente/)
    expect(executionApi.command).not.toHaveBeenCalled()
    fireEvent.click(
      screen.getByLabelText('El cliente pidió la segunda vuelta.'),
    )
    submit('Registrar segunda vuelta')
    await waitFor(() => expect(executionApi.command).toHaveBeenCalledOnce())
    const [path, body] = vi.mocked(executionApi.command).mock.calls[0]
    expect(path).toBe(
      '/admin/dispatches/dispatch/custody-incidents/incident/resolve',
    )
    expect(body).toEqual({
      assignmentId: incidentExecution.activeAssignmentId,
      expectedRevision: incidentExecution.revision,
      reason: 'El cliente no abrió; llamada confirmada',
      occurredAt: new Date('2026-11-30T12:00').toISOString(),
      confirmationMethod: 'PHONE',
      type: 'RETRY_DELIVERY',
      custodianConfirmed: true,
    })
  })
  it('CLOSE_UNDELIVERED sends only the courier confirmation', async () => {
    form()
    choose('CLOSE_UNDELIVERED')
    expect(screen.getByText(/no se le cobra nada/)).toBeInTheDocument()
    expect(screen.getByText(/fuera del sistema/)).toBeInTheDocument()
    for (const c of screen.getAllByRole('checkbox')) fireEvent.click(c)
    submit('Cerrar como no entregado')
    await waitFor(() => expect(executionApi.command).toHaveBeenCalledOnce())
    const body = vi.mocked(executionApi.command).mock.calls[0][1]
    expect(body).toMatchObject({
      type: 'CLOSE_UNDELIVERED',
      custodianConfirmed: true,
    })
    for (const field of [
      'originConfirmed',
      'originContactLabel',
      'originContactRole',
      'recipient',
      'releasingCustodianConfirmed',
      'customerRequested',
    ])
      expect(body).not.toHaveProperty(field)
  })
  it('stops offering the return after 409 PURCHASE_RETURN_NOT_ALLOWED', async () => {
    vi.mocked(executionApi.command).mockRejectedValue(
      normalizeError(409, { code: 'PURCHASE_RETURN_NOT_ALLOWED' }),
    )
    form()
    choose('RETURN_TO_ORIGIN')
    fireEvent.change(
      screen.getByLabelText('Contacto receptor en origen (nombre o etiqueta)'),
      { target: { value: 'Encargado' } },
    )
    fireEvent.change(screen.getByLabelText('Rol del contacto en origen'), {
      target: { value: 'Responsable' },
    })
    for (const c of screen.getAllByRole('checkbox')) fireEvent.click(c)
    submit('Confirmar devolución física')
    expect(await screen.findByText(/Sin regreso a la tienda/)).toBeVisible()
    expect(options()).toEqual([
      'TRANSFER',
      'RETRY_DELIVERY',
      'CLOSE_UNDELIVERED',
    ])
    expect(
      screen.getByRole('button', { name: 'Confirmar transferencia física' }),
    ).toBeInTheDocument()
  })
  it('a backend without #64 rejects the new type and the form falls back to the original options', async () => {
    vi.mocked(executionApi.command).mockRejectedValue(
      normalizeError(400, {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        errors: [
          'type must be one of the following values: RETURN_TO_ORIGIN, TRANSFER',
        ],
      }),
    )
    form()
    choose('CLOSE_UNDELIVERED')
    for (const c of screen.getAllByRole('checkbox')) fireEvent.click(c)
    submit('Cerrar como no entregado')
    expect(
      await screen.findByText(/no ofrece el reintento ni el cierre/),
    ).toBeVisible()
    expect(options()).toEqual(['RETURN_TO_ORIGIN', 'TRANSFER'])
  })
  it.each(['PURCHASE_RETRY_EXPIRED', 'PURCHASE_RETRY_ALREADY_USED'])(
    '%s withdraws the retry and keeps the close',
    async (code) => {
      vi.mocked(executionApi.command).mockRejectedValue(
        normalizeError(409, { code }),
      )
      form()
      choose('RETRY_DELIVERY')
      for (const c of screen.getAllByRole('checkbox')) fireEvent.click(c)
      submit('Registrar segunda vuelta')
      await waitFor(() =>
        expect(options()).toEqual([
          'RETURN_TO_ORIGIN',
          'TRANSFER',
          'CLOSE_UNDELIVERED',
        ]),
      )
    },
  )
  it('a validation 400 unrelated to the type does not hide anything', () => {
    notePurchaseRejection('dispatch', 'RETRY_DELIVERY', {
      status: 400,
      code: 'HTTP_400',
      details: [],
    })
    form()
    expect(options()).toContain('RETRY_DELIVERY')
  })
  it('PURCHASE_CLOSE_TOO_EARLY keeps both options available', async () => {
    vi.mocked(executionApi.command).mockRejectedValue(
      normalizeError(409, { code: 'PURCHASE_CLOSE_TOO_EARLY' }),
    )
    form()
    choose('CLOSE_UNDELIVERED')
    for (const c of screen.getAllByRole('checkbox')) fireEvent.click(c)
    submit('Cerrar como no entregado')
    expect(await screen.findByText(/Todavía no se puede cerrar/)).toBeVisible()
    expect(options()).toContain('RETRY_DELIVERY')
    expect(options()).toContain('CLOSE_UNDELIVERED')
  })
})

describe('IncidentPage', () => {
  const page = () =>
    mount(
      <Routes>
        <Route
          path="/custody-incidents/:dispatchId/:incidentId"
          element={<IncidentPage />}
        />
      </Routes>,
      '/custody-incidents/dispatch/incident',
    )
  it('offers the purchase resolutions on a «Comprar» already picked up', async () => {
    page()
    await screen.findByLabelText('Tipo de resolución')
    expect(options()).toContain('RETRY_DELIVERY')
    expect(adminDispatches.get).toHaveBeenCalledWith(
      'dispatch',
      expect.any(AbortSignal),
    )
  })
  it('before pickup nothing was bought: only the original options', async () => {
    vi.mocked(executionApi.detail).mockResolvedValue({
      ...structuredClone(detailFixture),
      execution: { ...incidentExecution, phase: 'TO_PICKUP' },
    })
    page()
    await screen.findByLabelText('Tipo de resolución')
    expect(options()).toEqual(['RETURN_TO_ORIGIN', 'TRANSFER'])
  })
  it('a failed dispatch read keeps the original options', async () => {
    vi.mocked(adminDispatches.get).mockRejectedValue(new ApiError(500, 'x'))
    page()
    await screen.findByLabelText('Tipo de resolución')
    expect(options()).toEqual(['RETURN_TO_ORIGIN', 'TRANSFER'])
  })
  it.each([
    ['RETRY_DELIVERY', 'Reintento de entrega (segunda vuelta)'],
    ['CLOSE_UNDELIVERED', 'No entregado (cierre sin regreso a la tienda)'],
  ])('shows a recorded %s with its own label', async (type, label) => {
    vi.mocked(executionApi.incident).mockResolvedValue({
      ...incidentFixture,
      incident: { ...incidentFixture.incident, resolvedAt: '2026-12-01' },
      resolution: {
        id: 'resolution',
        type: type as 'RETRY_DELIVERY',
        reason: 'Cliente pidió otra vuelta',
        actorUserId: 'admin',
        occurredAt: '2026-11-30T16:00:00Z',
        recordedAt: '2026-11-30T16:01:00Z',
        fromAssignmentId: incidentFixture.incident.assignmentId,
        toAssignmentId: null,
        confirmations: {
          type: type as 'RETRY_DELIVERY',
          custodianConfirmed: true,
          assignmentId: incidentFixture.incident.assignmentId,
          expectedRevision: 4,
          reason: 'Cliente pidió otra vuelta',
          occurredAt: '2026-11-30T16:00:00Z',
          confirmationMethod: 'PHONE',
        },
      },
    })
    page()
    expect(await screen.findByText(label)).toBeInTheDocument()
  })
})

it('ExecutionProgress says «No entregado» instead of returned to origin', () => {
  const returned = {
    ...executionFixture,
    custodyStatus: 'RETURNED' as const,
    activeAssignmentId: null,
  }
  const view = mount(<ExecutionProgress execution={returned} undelivered />)
  expect(
    screen.getByText('Sin entrega al destinatario · No entregado'),
  ).toBeInTheDocument()
  expect(screen.queryByText(/Devuelto al origen/)).toBeNull()
  view.unmount()
  mount(<ExecutionProgress execution={returned} />)
  expect(
    screen.getByText('Sin entrega al destinatario · Devuelto al origen'),
  ).toBeInTheDocument()
})

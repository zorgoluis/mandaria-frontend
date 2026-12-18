import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { callPath } from '../dispatch/courier-path'
import { CallList } from '../dispatch/CourierCalls'
import { api } from '../services/api'
vi.mock('../services/api', () => ({ api: vi.fn() }))
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})
it('RC13 strips admin filters and forces the selected provider', () => {
  expect(
    callPath(
      'mine',
      { restaurantId: 'private', providerId: 'other', folio: 'F /1' },
      1,
    ),
  ).toBe('/provider/courier-calls?page=1&folio=F+%2F1&providerId=mine')
  expect(() => callPath('', {}, 1)).toThrow()
})
it('RC06 keeps filters, branch and inclusive Mexico dates when paging', () => {
  const path = callPath(
    null,
    {
      branchId: 'branch',
      from: '2026-12-01',
      to: '2026-12-01',
      status: 'QUOTED',
    },
    2,
  )
  expect(path).toContain('/admin/courier-calls?page=2')
  const params = new URL(path, 'https://example.com').searchParams
  expect(params.get('branchId')).toEqual('branch')
  expect(params.get('status')).toEqual('QUOTED')
  expect(params.get('from')).toBe('2026-12-01T06:00:00.000Z')
  expect(params.get('to')).toBe('2026-12-02T05:59:59.999Z')
})
it.each([null, 'mine'])(
  'RC13/16 only admin sees ledger and timeline, scope %s',
  async (provider) => {
    const now = new Date().toISOString()
    vi.mocked(api).mockResolvedValue({
      total: 1,
      page: 1,
      limit: 20,
      items: [
        {
          id: 'x',
          folio: 'R-1',
          status: 'CONVERTED',
          createdAt: now,
          updatedAt: now,
          expiresAt: now,
          deliveryRequestPublicId: 'MDR-1',
          restaurantId: 'restaurant-one',
          credits: [
            {
              referenceId: 'dispatch',
              type: 'SERVICE_AWARD',
              amount: -1,
              createdAt: now,
            },
          ],
          events: [
            {
              operation: 'release',
              createdAt: now,
              status: 'SEARCHING',
              reason: 'motivo privado',
            },
          ],
        },
      ],
    })
    render(
      <MemoryRouter>
        <QueryClientProvider client={new QueryClient()}>
          <CallList provider={provider} />
        </QueryClientProvider>
      </MemoryRouter>,
    )
    fireEvent.click(await screen.findByText('R-1'))
    expect(screen.getByText('Llamadas · 1')).toBeInTheDocument()
    expect(screen.queryByText('Aceptar')).toBeNull()
    expect(!!screen.queryByText(/Liberación/)).toBe(!provider)
    expect(!!screen.queryByText(/motivo privado/)).toBe(!provider)
    expect(!!screen.queryByText(/Créditos reservados/)).toBe(!provider)
    expect(!!screen.queryByText('restaurant-one')).toBe(!provider)
    expect(!!screen.queryByRole('link', { name: 'MDR-1' })).toBe(!provider)
  },
)

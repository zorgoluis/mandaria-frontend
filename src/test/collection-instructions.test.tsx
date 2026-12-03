import { beforeEach, describe, expect, it } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import { QueryClientProvider, useQuery } from '@tanstack/react-query'
import { CollectionInstructionsBlock } from '../collection-instructions/CollectionInstructionsBlock'
import { isSupportedCollection } from '../collection-instructions/validation'
import type { CollectionInstructions } from '../collection-instructions/types'
import { PaymentBlock } from '../driver-portal/pages'
import { queryClient } from '../services/query'
import { driverKeys, refreshDriverPortal } from '../driver-portal/queries'
import type { ReactNode } from 'react'

const current: CollectionInstructions = {
  applicability: 'CURRENT',
  goodsPaidToRestaurant: true,
  advanceToRestaurant: false,
  collectGoodsFromRecipient: false,
  deliveryFee: { amount: '25.10', currency: 'MXN' },
  payer: 'RECIPIENT',
  method: 'CASH',
  dueAt: 'DELIVERY',
  component: 'DELIVERY_FEE',
}
const payment = {
  deliveryFee: { amount: '99.00', currency: 'USD' },
  goodsValue: { amount: '800.00', currency: 'MXN' },
  goodsPaymentMode: 'COURIER_ADVANCE' as const,
  driverAdvancesGoods: true,
  driverAdvanceAmount: { amount: '800.00', currency: 'MXN' },
}
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
)
beforeEach(() => queryClient.clear())

describe('V1.13-D presentation', () => {
  it.each(['OFFER', 'CURRENT', 'HISTORICAL'] as const)(
    '%s uses the exact amount and only CURRENT instructs collection',
    (applicability) => {
      render(
        <CollectionInstructionsBlock value={{ ...current, applicability }} />,
        { wrapper },
      )
      expect(screen.getByText(/25.10 MXN/)).toBeInTheDocument()
      expect(screen.queryByText(/Cobra únicamente/)).toBe(
        applicability === 'CURRENT'
          ? screen.getByText(/Cobra únicamente/)
          : null,
      )
      if (applicability === 'HISTORICAL')
        expect(
          screen.getByText(/no es una instrucción vigente/),
        ).toBeInTheDocument()
      if (applicability === 'OFFER')
        expect(
          screen.getByText(/todavía no es una instrucción/),
        ).toBeInTheDocument()
    },
  )
  it('preserves decimal precision and backend currency without conversion', () => {
    render(
      <CollectionInstructionsBlock
        value={{
          ...current,
          deliveryFee: { amount: '9007199254740993.10', currency: 'USD' },
        }}
      />,
      { wrapper },
    )
    expect(screen.getByText(/9007199254740993.10 USD/)).toBeInTheDocument()
  })
  it.each([
    null,
    {},
    { ...current, method: 'CARD' },
    { ...current, payer: 'SENDER' },
    { ...current, applicability: 'OTHER' },
    { ...current, advanceToRestaurant: true },
    { ...current, deliveryFee: { amount: '25.1', currency: 'MXN' } },
    { ...current, deliveryFee: { amount: '-25.10', currency: 'MXN' } },
  ])('never invents instructions for unsupported data %#', (value) => {
    expect(isSupportedCollection(value)).toBe(false)
    render(<CollectionInstructionsBlock value={value} />, { wrapper })
    expect(screen.queryByText(/Cobra únicamente/)).toBeNull()
    expect(
      screen.getByText(/Instrucciones de cobro no disponibles/),
    ).toBeInTheDocument()
  })
  it('renders nothing when absent', () => {
    const view = render(<CollectionInstructionsBlock value={undefined} />, {
      wrapper,
    })
    expect(view.container).toBeEmptyDOMElement()
  })
  // The owner's service and assignment views were retired with the owner dispatch.
  it.each(['independent'] as const)(
    'uses the projection on %s and preserves legacy when absent',
    () => {
      const block = (value?: CollectionInstructions) => (
        <PaymentBlock payment={payment} collectionInstructions={value} />
      )
      const view = render(block(current), { wrapper })
      expect(
        screen.getByText(/Cobra únicamente el envío: 25.10 MXN/),
      ).toBeInTheDocument()
      expect(screen.queryByText(/800.00/)).toBeNull()
      view.rerender(block())
      expect(screen.queryByText(/Cobra únicamente/)).toBeNull()
      expect(screen.getAllByText(/800.00/).length).toBeGreaterThan(0)
    },
  )
})

describe('operational cache refresh', () => {
  it('take replaces the previous projection through existing refetch', async () => {
    let next: { collectionInstructions?: CollectionInstructions } = {
      collectionInstructions: { ...current, applicability: 'OFFER' },
    }
    function Surface() {
      const query = useQuery({
        queryKey: driverKeys.me,
        queryFn: async () => next,
      })
      return (
        <CollectionInstructionsBlock
          value={query.data?.collectionInstructions}
        />
      )
    }
    render(<Surface />, { wrapper })
    await screen.findByText(/25.10 MXN/)
    next = {
      collectionInstructions: {
        ...current,
        applicability: 'CURRENT',
        deliveryFee: { amount: '31.20', currency: 'MXN' },
      },
    }
    await act(async () => {
      await refreshDriverPortal()
    })
    await waitFor(() => expect(screen.queryByText(/25.10 MXN/)).toBeNull())
    expect(screen.getByText(/31.20 MXN/)).toBeInTheDocument()
  })
})

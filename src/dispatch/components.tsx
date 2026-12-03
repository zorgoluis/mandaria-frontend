import type { DispatchSearch } from './search'
import { Badge } from '../components/ui'
import { dispatchStatusLabels } from './format'
import type { DispatchStatus } from './types'

export function DispatchBadge({
  status,
  search,
  purchase = false,
}: {
  status: DispatchStatus
  search?: DispatchSearch
  /**
   * Direct «Comprar»: since backend 1.18.0 a RETURNED dispatch may be a CLOSE_UNDELIVERED, which
   * never went back to the store. Only the request detail tells them apart.
   */
  purchase?: boolean
}) {
  const label =
    status === 'RETURNED' && purchase
      ? 'Devuelto o no entregado'
      : status === 'OPEN' && search?.state === 'RETRY_PENDING'
        ? 'En espera de reintento'
        : status === 'OPEN' && search?.state === 'SEARCHING'
          ? 'Buscando repartidor'
          : dispatchStatusLabels[status]
  return <Badge value={status} label={label} />
}

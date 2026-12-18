import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Panel } from '../components/design'
import {
  PageTitle,
  Field,
  Badge,
  InfoGrid,
  Loading,
  ErrorState,
  Pagination,
  Table,
} from '../components/ui'
import { ProviderScope } from '../logistics/components'
import { api } from '../services/api'
import { callPath, adminFields } from './courier-path'
import { date } from '../utils/format'
import '../admin-reports/reports.css'

const eventNames: Record<string, string> = {
  release: 'Liberación',
  destination: 'Destino actualizado',
  authorize: 'Envío autorizado por el negocio',
  quote: 'Cotización generada',
}

const states = {
  SEARCHING: ['Buscando repartidor', 'pending'],
  RESERVED: ['En camino al negocio', 'active'],
  AT_BUSINESS: ['En el negocio', 'active'],
  QUOTED: ['Cotizada', 'pending'],
  CONVERTED: ['Envío creado', 'completed'],
  CANCELLED: ['Cancelada', 'cancelled'],
  EXPIRED: ['Vencida', 'expired'],
}
interface Call {
  id: string
  folio: string
  status: keyof typeof states
  createdAt: string
  updatedAt: string
  expiresAt: string
  driverId: string | null
  vehicleId: string | null
  deliveryRequestPublicId: string | null
  deliveryStatus: string | null
  integrationClientId?: string
  restaurantId?: string
  branchId?: string
  providerId?: string
  reservedCredits?: number
  events?: {
    operation: string
    status: keyof typeof states
    createdAt: string
    reason: string | null
    driverId: string | null
  }[]
  credits?: {
    referenceId: string
    type: string
    amount: number
    createdAt: string
  }[]
}
interface Listing {
  page: number
  limit: number
  total: number
  items: Call[]
}
const labels = [
  'Integración de origen (ID)',
  'Restaurante (ID)',
  'Sucursal (ID)',
  'Flotilla (ID)',
]
export function CourierCallsPage({ fleet = false }: { fleet?: boolean }) {
  return (
    <>
      <PageTitle
        title="Llamadas de restaurante"
        description={
          fleet
            ? 'Asignaciones de mi flotilla durante los últimos 12 meses. Solo consulta.'
            : 'Seguimiento de solicitudes de repartidor. Cada folio cuenta una vez, incluso después de crear el envío.'
        }
      />
      {fleet ? (
        <ProviderScope>
          {(scope) =>
            scope.role === 'PROVIDER_ADMIN' ? (
              <CallList key={scope.providerId} provider={scope.providerId} />
            ) : null
          }
        </ProviderScope>
      ) : (
        <CallList provider={null} />
      )}
    </>
  )
}

export function CallList({ provider }: { provider: string | null }) {
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [page, setPage] = useState(1)
  const [invalid, setInvalid] = useState(false)
  const [selected, select] = useState('')
  const path = callPath(provider, filters, page)
  const admin = provider === null
  const result = useQuery({
    queryKey: ['courier-calls', path],
    queryFn: ({ signal }) => api<Listing>(path, 'GET', undefined, signal),
    refetchInterval: 15000,
    staleTime: 0,
    gcTime: 0,
  })
  const data = result.data
  const current = data?.items.find((item) => item.id === selected)
  return (
    <>
      <Panel
        title="Filtros"
        description="Fechas en horario del centro de México. Actualización cada 15 segundos."
      >
        <form
          className="report-filters panel-body"
          onSubmit={(e) => {
            e.preventDefault()
            const values = Object.fromEntries(
              [...new FormData(e.currentTarget)].map(([k, v]) => [
                k,
                String(v).trim(),
              ]),
            )
            if (values.from && values.to && values.from > values.to) {
              setInvalid(true)
              return
            }
            setFilters(values)
            setInvalid(false)
            select('')
            setPage(1)
          }}
          onReset={() => {
            setInvalid(false)
            setPage(1)
            setFilters({})
            select('')
          }}
        >
          <Field label="Folio">
            <input name="folio" maxLength={100} />
          </Field>
          <Field label="Estado">
            <select name="status">
              <option value="">Todos</option>
              {Object.entries(states).map(([value, [label]]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Desde">
            <input type="date" name="from" />
          </Field>
          <Field label="Hasta">
            <input type="date" name="to" />
          </Field>
          {admin &&
            adminFields.map((name, index) => (
              <Field key={name} label={labels[index]}>
                <input name={name} maxLength={150} />
              </Field>
            ))}
          <button className="button">Aplicar</button>
          <button className="button secondary" type="reset">
            Limpiar
          </button>
          {invalid && <p role="alert">Revisa el orden de las fechas.</p>}
        </form>
      </Panel>
      {result.isError ? (
        <ErrorState error={result.error} retry={() => void result.refetch()} />
      ) : !data ? (
        <Loading />
      ) : (
        <>
          <Panel
            title={'Llamadas · ' + data.total}
            actions={
              <button
                className="button secondary small"
                onClick={() => void result.refetch()}
              >
                Actualizar
              </button>
            }
          >
            <Table
              stacked
              rows={data.items}
              emptyTitle="Sin llamadas"
              empty="No hay llamadas para los filtros seleccionados."
              columns={[
                {
                  label: 'Folio',
                  render: (r) => (
                    <button
                      className="button secondary small"
                      aria-expanded={selected === r.id}
                      onClick={() => select(selected === r.id ? '' : r.id)}
                    >
                      {r.folio}
                    </button>
                  ),
                },
                { label: 'Solicitud', render: (r) => date(r.createdAt) },
                {
                  label: 'Estado',
                  render: (r) => (
                    <Badge
                      value={states[r.status]?.[1] ?? 'pending'}
                      label={states[r.status]?.[0]}
                    />
                  ),
                },
                { label: 'Último cambio', render: (r) => date(r.updatedAt) },
                {
                  label: 'Envío',
                  render: (r) =>
                    r.deliveryRequestPublicId ? (
                      admin ? (
                        <Link
                          to={
                            '/delivery-requests/' +
                            encodeURIComponent(r.deliveryRequestPublicId)
                          }
                        >
                          {r.deliveryRequestPublicId}
                        </Link>
                      ) : (
                        r.deliveryRequestPublicId
                      )
                    ) : (
                      'Pendiente'
                    ),
                },
              ]}
            />
            <Pagination
              page={data.page}
              total={data.total}
              totalPages={Math.ceil(data.total / data.limit)}
              onPage={(p) => {
                setPage(p)
                select('')
              }}
            />
          </Panel>
          {current && (
            <Panel
              title={'Detalle · ' + current.folio}
              description="Solo consulta"
            >
              <div className="panel-body">
                <InfoGrid
                  items={[
                    ['Conductor', current.driverId ?? 'Sin asignar'],
                    ['Unidad', current.vehicleId ?? 'Sin asignar'],
                    ['Última actividad', date(current.updatedAt)],
                    [
                      'Estado del envío',
                      current.deliveryStatus ? (
                        <Badge value={current.deliveryStatus} />
                      ) : (
                        'Sin envío'
                      ),
                    ],
                    [
                      'Tiempo hasta el último cambio',
                      Math.max(
                        0,
                        Math.floor(
                          (Date.parse(current.updatedAt) -
                            Date.parse(current.createdAt)) /
                            60000,
                        ),
                      ) + ' min',
                    ],
                    ['Vencimiento', date(current.expiresAt)],
                  ]}
                />
                {admin && (
                  <>
                    <InfoGrid
                      items={[
                        ['Integración', current.integrationClientId],
                        ['Restaurante', current.restaurantId],
                        ['Sucursal', current.branchId],
                        ['Flotilla', current.providerId ?? '—'],
                        ['Créditos reservados', current.reservedCredits ?? 0],
                      ]}
                    />
                    <h3>Actividad reciente</h3>
                    <ol>
                      {current.events?.map((event, index) => (
                        <li key={index}>
                          {date(event.createdAt)} ·{' '}
                          {eventNames[event.operation.toLowerCase()] ??
                            states[event.status]?.[0] ??
                            event.operation}{' '}
                          {event.driverId}{' '}
                          {event.reason === 'WAIT_ALERT'
                            ? 'Demora en la atención'
                            : event.reason === 'SEARCH_TIMEOUT'
                              ? 'Tiempo de búsqueda agotado'
                              : event.reason}
                        </li>
                      ))}
                    </ol>
                    <h3>Movimientos de crédito</h3>
                    {current.credits?.length ? (
                      <ul>
                        {current.credits.map((entry, i) => (
                          <li key={i}>
                            {date(entry.createdAt)} ·{' '}
                            {entry.type === 'SERVICE_REFUND'
                              ? 'Devolución'
                              : 'Consumo'}{' '}
                            · {entry.amount} ·{' '}
                            <Link
                              to={
                                '/dispatches/' +
                                encodeURIComponent(entry.referenceId)
                              }
                            >
                              Ver despacho
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>Sin movimientos.</p>
                    )}
                  </>
                )}
              </div>
            </Panel>
          )}
        </>
      )}
    </>
  )
}

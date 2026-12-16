import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bike, Coins, PackageCheck, PackageX, Wallet } from 'lucide-react'
import {
  Badge,
  ErrorState,
  Field,
  Loading,
  PageTitle,
  Pagination,
  Table,
} from '../components/ui'
import { Notice, Panel, StatCard } from '../components/design'
import { useAuth } from '../auth/context'
import { ProviderScope } from '../logistics/components'
import { initialFilters, validReportRange } from '../admin-reports/service'
import { labels } from '../utils/format'
import type { ProviderContext } from '../logistics/types'
import {
  analytics,
  PAGE_SIZE,
  type AnalyticsRange,
  type DriverFigures,
  type Money,
} from './service'
import '../admin-reports/reports.css'

const money = (values: Money[]) =>
  values.length
    ? values
        .map(
          (m) =>
            `${Number(m.amount).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${m.currency}`,
        )
        .join(' · ')
    : 'Sin importes'
const instant = (value: string | null) =>
  value
    ? new Date(value).toLocaleString('es-MX', {
        timeZone: 'America/Mexico_City',
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : 'Sin registro'
const duration = (s: number) =>
  `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`
const results: Record<string, string> = {
  IN_PROGRESS: 'En curso',
  DELIVERED: 'Entregado',
  RELEASED: 'Liberado',
  CANCELLED: 'Cancelado',
  RETURNED: 'Devuelto',
}
const pages = (total: number) => Math.ceil(total / PAGE_SIZE)

/** PROVIDER_ADMIN: what my fleet and each of my drivers did. Read only. */
export function ProviderAnalyticsPage() {
  return (
    <>
      <PageTitle
        title="Analítico de mi flotilla"
        description="Viajes, importe de envíos y créditos por conductor y por unidad. Hasta un año por consulta, en horario de México."
      />
      <ProviderScope>
        {(scope) => <FleetAnalytics key={scope.providerId} scope={scope} />}
      </ProviderScope>
    </>
  )
}
function FleetAnalytics({ scope }: { scope: ProviderContext }) {
  const first = () => {
    const { from, to } = initialFilters()
    return { from, to }
  }
  const [range, setRange] = useState<AnalyticsRange>(first)
  const [draft, setDraft] = useState(range)
  const [message, setMessage] = useState('')
  const [driver, setDriver] = useState<DriverFigures | null>(null)
  // The analytics routes exist for the owner only; an administrator uses «Reportes».
  if (scope.role !== 'PROVIDER_ADMIN')
    return (
      <Notice tone="info">
        El analítico de flotilla es del propietario. Para administración general
        usa «Reportes» con el filtro de flotilla.
      </Notice>
    )
  function apply(e: FormEvent) {
    e.preventDefault()
    if (!validReportRange(draft.from, draft.to)) {
      setMessage(
        'Elige fechas válidas, en orden, con un máximo de un año calendario.',
      )
      return
    }
    setMessage('')
    setDriver(null)
    setRange(draft)
  }
  return (
    <>
      <Panel
        title="Periodo"
        description="Desde y hasta incluyen el día completo. Cada movimiento cuenta en la fecha en que ocurrió."
      >
        <form className="report-filters panel-body" onSubmit={apply}>
          <Field label="Desde">
            <input
              type="date"
              required
              value={draft.from}
              onChange={(e) => setDraft({ ...draft, from: e.target.value })}
            />
          </Field>
          <Field label="Hasta">
            <input
              type="date"
              required
              value={draft.to}
              onChange={(e) => setDraft({ ...draft, to: e.target.value })}
            />
          </Field>
          <div className="report-actions">
            <button className="button">Consultar</button>
          </div>
          {message && <p role="alert">{message}</p>}
        </form>
      </Panel>
      <Summary scope={scope} range={range} />
      <Drivers
        scope={scope}
        range={range}
        selected={driver}
        select={setDriver}
      />
      {driver && (
        <Deliveries
          key={driver.driverId}
          scope={scope}
          range={range}
          driver={driver}
          close={() => setDriver(null)}
        />
      )}
      <Vehicles scope={scope} range={range} />
    </>
  )
}
type Section = { scope: ProviderContext; range: AnalyticsRange }
function useKey(scope: ProviderContext, range: AnalyticsRange) {
  const { user } = useAuth()
  return ['provider-analytics', user?.id, scope.providerId, range]
}
function Summary({ scope, range }: Section) {
  const key = useKey(scope, range)
  const query = useQuery({
    queryKey: [...key, 'summary'],
    queryFn: ({ signal }) => analytics.summary(scope.providerId, range, signal),
  })
  if (query.isPending) return <Loading />
  if (query.isError)
    return <ErrorState error={query.error} retry={() => void query.refetch()} />
  const s = query.data
  return (
    <>
      <p className="report-context">
        Periodo consultado: {s.from} al {s.to} · Actualizado: {instant(s.asOf)}
      </p>
      <div className="stat-grid">
        <StatCard
          title="Viajes entregados"
          icon={PackageCheck}
          value={s.delivered}
          note={`${s.taken} tomados por ${s.drivers} conductores.`}
        />
        <StatCard
          title="Importe de envíos"
          icon={Wallet}
          value={money(s.deliveryAmounts)}
          note="Tarifa de envío de lo entregado. No es una liquidación con tus conductores."
        />
        <StatCard
          title="Créditos consumidos"
          icon={Coins}
          value={s.credits.consumed}
          note={`${s.credits.refunded} devueltos · saldo actual ${s.credits.balance ?? 'sin cuenta'}.`}
        />
        <StatCard
          title="Liberados"
          icon={Bike}
          value={s.released}
          note="Servicios que un conductor tomó y devolvió."
        />
        <StatCard
          title="No entregados"
          icon={PackageX}
          value={s.cancelled + s.returned}
          note={`${s.cancelled} cancelados · ${s.returned} devueltos · ${s.incidents} incidencias.`}
        />
        <StatCard
          title="Efectivo declarado"
          icon={Wallet}
          value={money(s.declaredCollections)}
          note="Cobros de envío que tus conductores declararon; no es un pago verificado."
        />
      </div>
    </>
  )
}
function Drivers({
  scope,
  range,
  selected,
  select,
}: Section & {
  selected: DriverFigures | null
  select: (d: DriverFigures) => void
}) {
  const key = useKey(scope, range)
  const [page, setPage] = useState(1)
  const query = useQuery({
    queryKey: [...key, 'drivers', page],
    queryFn: ({ signal }) =>
      analytics.drivers(scope.providerId, range, page, signal),
  })
  return (
    <Panel
      title="Por conductor"
      description="Los créditos se atribuyen a quien tomó o liberó el servicio. Incluye a quien ya salió de la flotilla si trabajó para ella."
    >
      {query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : (
        <>
          {query.data.connectionHistorySince && (
            <p className="report-context panel-body">
              El tiempo conectado se registra desde{' '}
              {instant(query.data.connectionHistorySince)}.
            </p>
          )}
          <Table
            stacked
            rows={query.data.items.map((d) => ({ ...d, id: d.driverId }))}
            empty="Tu flotilla no tiene conductores ni servicios en este periodo."
            columns={[
              {
                label: 'Conductor',
                render: (d) => (
                  <>
                    {d.name}{' '}
                    {d.inFleet ? (
                      <Badge value={d.status} />
                    ) : (
                      <Badge
                        value="INACTIVE"
                        label="Ya no está en la flotilla"
                      />
                    )}
                  </>
                ),
              },
              { label: 'Tomados', render: (d) => d.taken },
              { label: 'Entregados', render: (d) => d.delivered },
              { label: 'Liberados', render: (d) => d.released },
              {
                label: 'No entregados',
                render: (d) => d.cancelled + d.returned,
              },
              {
                label: 'Importe de envíos',
                render: (d) => money(d.deliveryAmounts),
              },
              {
                label: 'Créditos',
                render: (d) =>
                  `${d.creditsConsumed} consumidos · ${d.creditsRefunded} devueltos`,
              },
              {
                label: 'Tiempo conectado',
                render: (d) => duration(d.connectedSeconds),
              },
              {
                label: 'Viajes',
                render: (d) => (
                  <button
                    className="button secondary small"
                    aria-pressed={selected?.driverId === d.driverId}
                    onClick={() => select(d)}
                  >
                    Ver viajes
                  </button>
                ),
              },
            ]}
          />
          <Pagination
            page={page}
            totalPages={pages(query.data.total)}
            total={query.data.total}
            onPage={setPage}
          />
        </>
      )}
    </Panel>
  )
}
function Deliveries({
  scope,
  range,
  driver,
  close,
}: Section & { driver: DriverFigures; close: () => void }) {
  const key = useKey(scope, range)
  const [page, setPage] = useState(1)
  const query = useQuery({
    queryKey: [...key, 'deliveries', driver.driverId, page],
    queryFn: ({ signal }) =>
      analytics.deliveries(
        scope.providerId,
        driver.driverId,
        range,
        page,
        signal,
      ),
  })
  return (
    <Panel
      title={`Viajes de ${driver.name}`}
      description="Los servicios que tomó para tu flotilla en el periodo, del más reciente al más antiguo."
      actions={
        <button className="button secondary small" onClick={close}>
          Cerrar
        </button>
      }
    >
      {query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : (
        <>
          <Table
            stacked
            rows={query.data.items.map((t) => ({ ...t, id: t.assignmentId }))}
            empty="Este conductor no tomó servicios en el periodo."
            columns={[
              {
                label: 'Folio',
                render: (t) => t.deliveryRequestPublicId ?? 'Sin folio',
              },
              { label: 'Tomado', render: (t) => instant(t.takenAt) },
              {
                label: 'Resultado',
                render: (t) => (
                  <Badge
                    value={t.result}
                    label={results[t.result] ?? 'Otro resultado'}
                  />
                ),
              },
              { label: 'Zona', render: (t) => t.zone.name },
              {
                label: 'Unidad',
                render: (t) => t.vehicle.identifier ?? 'Sin registro',
              },
              {
                label: 'Importe del envío',
                render: (t) =>
                  t.deliveryAmount ? money([t.deliveryAmount]) : 'No entregado',
              },
              {
                label: 'Créditos',
                render: (t) =>
                  `${t.creditsConsumed} consumidos · ${t.creditsRefunded} devueltos`,
              },
            ]}
          />
          <Pagination
            page={page}
            totalPages={Math.ceil(query.data.total / query.data.pageSize)}
            total={query.data.total}
            onPage={setPage}
          />
        </>
      )}
    </Panel>
  )
}
function Vehicles({ scope, range }: Section) {
  const key = useKey(scope, range)
  const [page, setPage] = useState(1)
  const query = useQuery({
    queryKey: [...key, 'vehicles', page],
    queryFn: ({ signal }) =>
      analytics.vehicles(scope.providerId, range, page, signal),
  })
  return (
    <Panel
      title="Por unidad"
      description="Incluye las unidades dadas de baja: su historial se conserva."
    >
      {query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : (
        <>
          <Table
            stacked
            rows={query.data.items.map((v) => ({ ...v, id: v.vehicleId }))}
            empty="Tu flotilla no tiene unidades registradas."
            columns={[
              {
                label: 'Unidad',
                render: (v) => (
                  <>
                    {v.identifier} <Badge value={v.status} />
                  </>
                ),
              },
              { label: 'Tipo', render: (v) => labels[v.type] ?? v.type },
              { label: 'Tomados', render: (v) => v.taken },
              { label: 'Entregados', render: (v) => v.delivered },
              { label: 'Liberados', render: (v) => v.released },
              { label: 'Devueltos', render: (v) => v.returned },
              {
                label: 'Importe de envíos',
                render: (v) => money(v.deliveryAmounts),
              },
            ]}
          />
          <Pagination
            page={page}
            totalPages={pages(query.data.total)}
            total={query.data.total}
            onPage={setPage}
          />
        </>
      )}
    </Panel>
  )
}

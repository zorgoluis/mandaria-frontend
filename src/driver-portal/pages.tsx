import './reception.css'
import './vehicles.css'
import { DriverExecutionActions } from './execution'
import { reception, ready } from './reception-service'
import { startIndependent } from './attempts'
import { categoryBlock } from '../driver-category/contract'
import { CategorySummary } from '../driver-category/components'
import { ShippingPaymentBlock } from '../shipping/Payment'
import { SearchStatus } from '../dispatch/SearchStatus'
import { searchAllowsTake, dispatchPollInterval } from '../dispatch/search'
import { useNow } from '../dispatch/use-now'
import { legacyProjection } from '../dispatch/rules'
import { CollectionInstructionsBlock } from '../collection-instructions/CollectionInstructionsBlock'
import { ExecutionPanel, ExecutionProgress } from '../execution/components'
import { useExecutionBusy } from '../execution/commands'
import { DetailedPayment } from '../execution/payment'
import type { ExecutionFields } from '../execution/types'
import type { CollectionInstructions } from '../collection-instructions/types'
import { useState, type ReactNode } from 'react'
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  AlertTriangle,
  Car,
  Truck,
  FileCheck,
  Bike,
  PackageSearch,
  Coins,
  RefreshCw,
  Wallet,
} from 'lucide-react'
import {
  ActionForm,
  Badge,
  Empty,
  ErrorPage,
  ErrorState,
  Field,
  InfoGrid,
  Loading,
  Modal,
  PageTitle,
  Pagination,
} from '../components/ui'
import { useFeedback } from '../components/feedback-context'
import { useAuth } from '../auth/context'
import { ApiError, errorMessage } from '../services/errors'
import { km } from '../pricing/format'
import { duration } from '../quotes/format'
import { categoryLabels, weight } from '../delivery-requests/format'
import { date, labels } from '../utils/format'
import { creditCostLabel, formatCredits } from '../credits/format'
import { myDriverCredits } from '../credits/service'
import { creditKeys } from '../credits/queries'
import { driverPortal } from './service'
import { driverKeys, refreshDriverPortal } from './queries'
import {
  amount,
  portalBlock,
  releaseReasonLabels,
  vehicleDetail,
  vehicleLabel,
} from './format'
import {
  REASON_DETAIL_MAX,
  REASON_DETAIL_MIN,
  releaseReasons,
  type DriverDispatch,
  type DriverPaymentContext,
  type DriverSelf,
  type ReleaseReason,
} from './types'

const PAGE_SIZE = 20

/**
 * Temporary web portal for the independent driver, designed mobile first: it stands in for the
 * future Driver App. Only a DRIVER whose independent profile is APPROVED gets in.
 */
export function DriverPortal({
  children,
  showCategorySummary = true,
}: {
  showCategorySummary?: boolean
  children: (me: DriverSelf) => ReactNode
}) {
  const { user } = useAuth()
  const query = useQuery({
    queryKey: driverKeys.me,
    queryFn: ({ signal }) => driverPortal.me(signal),
    enabled: user?.role === 'DRIVER',
    staleTime: 0,
    refetchInterval: 15000,
  })
  if (user?.role !== 'DRIVER') return <ErrorPage code={403} />
  if (query.isPending) return <Loading />
  if (query.isError)
    return (
      <ErrorState
        error={query.error}
        retry={() => {
          void query.refetch()
        }}
      />
    )
  const blocked =
    categoryBlock(query.data.driverCategory) ??
    portalBlock(query.data.independent)
  if (blocked && !(query.data.activeDeliveryAssignment?.mode === 'INDEPENDENT'))
    return (
      <div className="panel">
        <p>
          <Link to="/driver/onboarding">
            Continuar mi verificación documental
          </Link>
        </p>
        {query.data.activeDeliveryAssignment?.execution && (
          <ExecutionProgress
            execution={query.data.activeDeliveryAssignment.execution}
            fleet
          />
        )}
        {query.data.activeDeliveryAssignment?.shippingPayment != null ? (
          <ShippingPaymentBlock
            value={query.data.activeDeliveryAssignment.shippingPayment}
          />
        ) : (
          <CollectionInstructionsBlock
            value={query.data.activeDeliveryAssignment?.collectionInstructions}
            collectionActionAllowed={
              query.data.activeDeliveryAssignment?.execution
                ? query.data.activeDeliveryAssignment
                    .collectionActionAllowed === true
                : undefined
            }
          />
        )}
        <Empty
          title="Todavía no puedes tomar servicios"
          description={blocked}
        />
        <p className="panel-note">
          Ser repartidor de un proveedor no habilita por sí solo a operar por
          cuenta propia: es una capacidad que Mandaria concede aparte.
        </p>
      </div>
    )
  return (
    <>
      {query.data.verification && !query.data.verification.canAdmitIdentity && (
        <p className="notice">
          La identidad requiere revisión para nuevas asignaciones.{' '}
          <Link to="/driver/onboarding">Consultar verificación</Link>. El
          servicio comprometido mantiene sus acciones autorizadas.
        </p>
      )}
      {showCategorySummary && (
        <CategorySummary value={query.data.driverCategory} />
      )}
      {children(query.data)}
    </>
  )
}

const tabs = [
  { to: '/driver/onboarding', label: 'Mi expediente', icon: Bike },
  { to: '/driver/reception', label: 'Zonas y turno', icon: PackageSearch },
  { to: '/driver/vehicles', label: 'Mis vehículos', icon: Wallet },
  { to: '/driver/credits', label: 'Créditos', icon: Coins },
] as const

export function PortalTabs() {
  return (
    <nav className="driver-tabs" aria-label="Portal del repartidor">
      {tabs.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to}>
          <Icon size={18} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

/** Delivery fee and goods value are different money and are never added together. */
export function PaymentBlock({
  payment,
  collectionInstructions,
  executionFields,
  beforeTaking = false,
}: {
  payment: DriverPaymentContext
  collectionInstructions?: CollectionInstructions
  executionFields?: ExecutionFields
  beforeTaking?: boolean
}) {
  if (executionFields?.shippingPayment != null && !executionFields.execution)
    return (
      <ShippingPaymentBlock
        value={executionFields.shippingPayment}
        offer={beforeTaking}
      />
    )
  if (executionFields?.execution)
    return (
      <DetailedPayment
        fields={executionFields}
        value={collectionInstructions}
        fee={payment.deliveryFee}
        goods={payment.goodsValue}
        advance={payment.driverAdvanceAmount}
      />
    )
  if (collectionInstructions !== undefined)
    return <CollectionInstructionsBlock value={collectionInstructions} />
  return (
    <div className="driver-payment">
      <div className="payment-row">
        <span>Envío</span>
        <strong>{amount(payment.deliveryFee)}</strong>
      </div>
      <div className="payment-row">
        <span>Mercancía</span>
        <strong>
          {payment.goodsValue ? amount(payment.goodsValue) : 'No informada'}
        </strong>
      </div>
      {payment.driverAdvancesGoods ? (
        <div className="driver-advance" role="note">
          <p>
            <AlertTriangle size={18} aria-hidden="true" />
            <strong>
              {payment.driverAdvanceAmount
                ? `Este servicio requiere que entregues ${amount(payment.driverAdvanceAmount)} al comercio al recoger el pedido.`
                : 'Este servicio requiere que entregues el valor de la mercancía al comercio al recoger el pedido.'}
            </strong>
          </p>
          <p className="muted">
            {beforeTaking
              ? 'Asegúrate de llevar ese efectivo antes de tomarlo. '
              : 'Recupera ese dinero al entregar. '}
            Mandaria no conoce tu saldo ni mueve ese dinero.
          </p>
        </div>
      ) : (
        payment.goodsPaymentMode === 'PREPAID' && (
          <p className="muted">
            La mercancía ya está pagada al comercio: no adelantas dinero.
          </p>
        )
      )}
      <p className="panel-note">
        El envío es lo que cobra el servicio; la mercancía es del comercio. No
        se suman.
      </p>
    </div>
  )
}

function ServiceCard({ dispatch }: { dispatch: DriverDispatch }) {
  const { service, paymentContext } = dispatch
  return (
    <article
      className="driver-service-card"
      aria-label={`Servicio en ${dispatch.serviceZone.name}`}
    >
      <header>
        <span className="tag">Servicio disponible</span>
        <strong>{amount(paymentContext.deliveryFee)}</strong>
      </header>
      <SearchStatus search={dispatch.search} />
      <dl>
        <div>
          <dt>Origen</dt>
          <dd>{service.pickup.address}</dd>
        </div>
        <div>
          <dt>Destino</dt>
          <dd>{service.dropoff.address}</dd>
        </div>
      </dl>
      <p className="driver-metrics">
        <span>{km(service.route.distanceMeters)}</span>
        <span>{duration(service.route.durationSeconds)}</span>
        <span className="credit-chip">
          Cuesta {creditCostLabel(dispatch.creditCost)}
        </span>
      </p>
      {dispatch.collectionInstructions === undefined &&
        paymentContext.driverAdvancesGoods && (
          <p className="driver-advance-chip">
            <AlertTriangle size={14} aria-hidden="true" />
            Requiere adelanto
            {paymentContext.driverAdvanceAmount
              ? ` de ${amount(paymentContext.driverAdvanceAmount)}`
              : ''}
          </p>
        )}
      {dispatch.shippingPayment != null ? (
        <ShippingPaymentBlock value={dispatch.shippingPayment} offer />
      ) : (
        <CollectionInstructionsBlock value={dispatch.collectionInstructions} />
      )}
      <Link
        className="button"
        to={`/driver/services/${encodeURIComponent(dispatch.id)}`}
      >
        VER SERVICIO
      </Link>
    </article>
  )
}

export function AvailableServicesPage() {
  return <DriverPortal>{(me) => <AvailableServices me={me} />}</DriverPortal>
}
function AvailableServices({ me }: { me: DriverSelf }) {
  const [page, setPage] = useState(1)
  const busy =
    me.activeDeliveryAssignment !== null &&
    (!me.independent?.canTakeServices ||
      me.activeDeliveryAssignments?.length !== 1)
  const query = useQuery({
    queryKey: driverKeys.available(page),
    queryFn: ({ signal }) => driverPortal.available(page, PAGE_SIZE, signal),
    enabled: !busy,
    refetchInterval: dispatchPollInterval,
  })
  return (
    <>
      <PageTitle
        title="Servicios disponibles"
        description="Tómalos por tu cuenta, con tus propios vehículos."
      />
      <PortalTabs />
      {busy ? (
        <div className="panel">
          <Empty
            title={
              me.activeDeliveryAssignments?.length === 2
                ? 'Tienes dos servicios en curso'
                : 'Ya tienes un servicio en curso'
            }
            description="Termina o libera un servicio para recibir nuevas solicitudes."
            action={
              <Link className="button" to="/driver/my-service">
                Ver mi servicio
              </Link>
            }
          />
        </div>
      ) : (
        <div className="panel">
          <div className="panel-toolbar">
            <div>
              <h2>Cerca de ti</h2>
              <p>Ordenados por vencimiento</p>
            </div>
            <button
              className="button secondary small"
              disabled={query.isFetching}
              onClick={() => {
                void query.refetch()
              }}
            >
              <RefreshCw size={14} className={query.isFetching ? 'spin' : ''} />
              Actualizar
            </button>
          </div>
          {query.isPending ? (
            <Loading />
          ) : query.isError ? (
            <ErrorState
              error={query.error}
              retry={() => {
                void query.refetch()
              }}
            />
          ) : query.data.items.length ? (
            <>
              <div className="driver-service-grid">
                {query.data.items.map((dispatch) => (
                  <ServiceCard key={dispatch.id} dispatch={dispatch} />
                ))}
              </div>
              <Pagination
                page={page}
                total={query.data.total}
                totalPages={query.data.totalPages}
                onPage={setPage}
              />
            </>
          ) : (
            <Empty
              title="No hay servicios disponibles"
              description="Cuando Mandaria publique un servicio que puedas tomar, aparecerá aquí."
            />
          )}
          <p className="panel-note">
            La lista se consulta periódicamente; también puedes usar Actualizar.
            Otro repartidor o proveedor puede tomar un servicio antes que tú.
          </p>
        </div>
      )}
    </>
  )
}

export function DriverServiceDetail() {
  const { id = '' } = useParams()
  return (
    <DriverPortal>
      {(me) => <ServiceRecord key={id} me={me} id={id} />}
    </DriverPortal>
  )
}
function ServiceRecord({ me, id }: { me: DriverSelf; id: string }) {
  const query = useQuery({
    queryKey: driverKeys.dispatch(id),
    queryFn: ({ signal }) => driverPortal.get(id, signal),
    refetchInterval: dispatchPollInterval,
    staleTime: 0,
  })
  // The backend answers 404 for a dispatch this driver can neither take nor owns, exactly as for
  // an unknown id. For the driver that means someone else took it: never "reintentar".
  if (query.error instanceof ApiError && query.error.status === 404)
    return (
      <>
        <PageTitle title="Servicio" back="/driver/services" />
        <div className="panel">
          <Empty
            title="Este servicio ya no está disponible."
            description="Otro repartidor o proveedor lo tomó antes, o ya no está publicado."
            action={
              <Link className="button" to="/driver/services">
                Ver otros servicios
              </Link>
            }
          />
        </div>
      </>
    )
  if (query.isPending || query.isError)
    return (
      <>
        <PageTitle title="Servicio" back="/driver/services" />
        {query.isPending ? (
          <Loading />
        ) : (
          <ErrorState
            error={query.error}
            retry={() => {
              void query.refetch()
            }}
          />
        )}
      </>
    )
  return <ServiceContent me={me} dispatch={query.data} />
}

function ServiceContent({
  me,
  dispatch,
}: {
  me: DriverSelf
  dispatch: DriverDispatch
}) {
  const now = useNow(!!dispatch.search && dispatch.status === 'OPEN')
  const [taking, setTaking] = useState(false)
  const receptionQuery = useQuery({
    queryKey: ['offer-reception', me.id],
    queryFn: reception.get,
    staleTime: 0,
    refetchOnWindowFocus: 'always',
    refetchOnReconnect: 'always',
    retry: false,
  })
  const { service, paymentContext } = dispatch
  const mine =
    dispatch.trackingMode === 'DETAILED'
      ? dispatch.access === 'OWNER'
      : dispatch.takenByMe
  const busyElsewhere =
    !mine &&
    me.activeDeliveryAssignment !== null &&
    (!me.independent?.canTakeServices ||
      me.activeDeliveryAssignments?.length !== 1)
  const gone = !mine && dispatch.status !== 'OPEN'
  return (
    <>
      <PageTitle
        title={service.deliveryRequestPublicId ?? 'Servicio'}
        description={dispatch.serviceZone.name}
        back={mine ? '/driver/my-service' : '/driver/services'}
        action={
          mine ? undefined : gone ? undefined : (
            <button
              className="button"
              disabled={
                receptionQuery.isError ||
                !ready(receptionQuery.data) ||
                receptionQuery.isFetching ||
                busyElsewhere ||
                dispatch.trackingMode === undefined ||
                !searchAllowsTake(dispatch.search, now)
              }
              onClick={() => setTaking(true)}
            >
              TOMAR SERVICIO
            </button>
          )
        }
      />
      <SearchStatus search={dispatch.search} />
      {gone && !dispatch.search && (
        <div className="panel">
          <Empty
            title="Este servicio ya no está disponible."
            description="Otro repartidor o proveedor lo tomó antes."
            action={
              <Link className="button" to="/driver/services">
                Ver otros servicios
              </Link>
            }
          />
        </div>
      )}
      {busyElsewhere && !gone && (
        <p className="warning notice" role="status">
          <AlertTriangle size={16} aria-hidden="true" />
          Ya tienes un servicio en curso. Libéralo antes de tomar otro.
        </p>
      )}
      <section className="panel" aria-labelledby="driver-route">
        <div className="panel-toolbar">
          <h2 id="driver-route">Ruta</h2>
        </div>
        <InfoGrid
          items={[
            ['Origen', service.pickup.address],
            ['Destino', service.dropoff.address],
            ['Distancia', km(service.route.distanceMeters)],
            ['Duración estimada', duration(service.route.durationSeconds)],
            ...(service.pickup.contactName !== undefined
              ? ([
                  ['Contacto en origen', service.pickup.contactName],
                  [
                    'Teléfono',
                    <a
                      href={`tel:${(service.pickup.contactPhone ?? '').replace(/[^\d+]/g, '')}`}
                    >
                      {service.pickup.contactPhone}
                    </a>,
                  ],
                ] as [string, ReactNode][])
              : []),
            ...(service.dropoff.contactName !== undefined
              ? ([
                  ['Contacto en destino', service.dropoff.contactName],
                  [
                    'Teléfono destino',
                    <a
                      href={`tel:${(service.dropoff.contactPhone ?? '').replace(/[^\d+]/g, '')}`}
                    >
                      {service.dropoff.contactPhone}
                    </a>,
                  ],
                ] as [string, ReactNode][])
              : []),
          ]}
        />
        {!mine && (
          <p className="panel-note">
            Los contactos y las instrucciones aparecen cuando tomas el servicio.
          </p>
        )}
      </section>
      <section className="panel" aria-labelledby="driver-money">
        <div className="panel-toolbar">
          <h2 id="driver-money">Cobro</h2>
        </div>
        <div className="panel-body">
          <PaymentBlock
            payment={paymentContext}
            collectionInstructions={dispatch.collectionInstructions}
            executionFields={dispatch}
            beforeTaking={!mine}
          />
        </div>
      </section>
      <section className="panel" aria-labelledby="driver-credits-cost">
        <div className="panel-toolbar">
          <h2 id="driver-credits-cost">Créditos Mandaria</h2>
        </div>
        <div className="panel-body">
          <InfoGrid
            items={[
              ['Costo del servicio', creditCostLabel(dispatch.creditCost)],
            ]}
          />
          <p className="panel-note">
            Los créditos son una unidad interna de Mandaria: no son pesos y no
            cambian el cobro del envío ni la mercancía.
          </p>
        </div>
      </section>
      <section className="panel" aria-labelledby="driver-packages">
        <div className="panel-toolbar">
          <h2 id="driver-packages">Paquetes</h2>
        </div>
        <ul className="package-list">
          {service.packages.map((item, index) => (
            <li key={index} className="package-card">
              <div className="package-heading">
                <span className="tag">
                  {categoryLabels[item.category] ?? 'Otro'}
                </span>
                {item.description && <strong>{item.description}</strong>}
              </div>
              <InfoGrid
                items={[
                  ['Cantidad', item.quantity.toLocaleString('es-MX')],
                  ['Peso', weight(item.weightKg)],
                  ['Frágil', item.isFragile ? 'Sí' : 'No'],
                ]}
              />
            </li>
          ))}
        </ul>
      </section>
      {mine && dispatch.trackingMode === 'DETAILED' && (
        <ExecutionPanel
          scope={{ surface: 'driver', dispatchId: dispatch.id }}
        />
      )}
      {taking && (
        <TakeDialog
          boundVehicle={me.activeDeliveryAssignment?.vehicleId}
          dispatch={dispatch}
          onClose={() => setTaking(false)}
        />
      )}
    </>
  )
}

/**
 * One backend call: take is atomic. The web never sends claim and assignment separately, and
 * the outcome is always read back because another executor may have taken it first.
 */
/**
 * Taking a service charges its credit cost, so the driver sees the real balance before confirming.
 * It is only a warning: the backend decides and can still answer INSUFFICIENT_CREDITS.
 */
function CreditCheck({ cost }: { cost: number | null }) {
  const account = useQuery({
    queryKey: creditKeys.account('driver', 'me'),
    queryFn: ({ signal }) => myDriverCredits.account(signal),
    staleTime: 0,
  })
  if (cost === null || !account.isSuccess) return null
  const short = account.data.balance < cost
  return (
    <p className={short ? 'warning notice' : 'panel-note'} role="note">
      {short && <AlertTriangle size={16} aria-hidden="true" />}
      Tu saldo es de {formatCredits(account.data.balance)}
      {short
        ? '. No alcanza para tomar este servicio: contacta a Mandaria para recargar créditos.'
        : '.'}
    </p>
  )
}

function TakeDialog({
  boundVehicle,
  dispatch,
  onClose,
}: {
  boundVehicle?: string
  dispatch: DriverDispatch
  onClose: () => void
}) {
  const navigate = useNavigate()
  const notify = useFeedback()
  const { user } = useAuth()
  const [vehicleId, setVehicleId] = useState(boundVehicle ?? '')
  const [gone, setGone] = useState(false)
  const [waiting, setWaiting] = useState<string | null>(null)
  const vehicles = useQuery({
    queryKey: driverKeys.vehicles,
    queryFn: ({ signal }) => driverPortal.vehicles(signal),
    staleTime: 0,
  })
  const usable = (vehicles.data ?? []).filter(
    (v) => v.status === 'ACTIVE' && (!boundVehicle || v.id === boundVehicle),
  )
  return (
    <Modal title="Tomar servicio" onClose={onClose}>
      {waiting ? (
        <>
          <p role="status">{waiting}</p>
          <button className="button" onClick={onClose}>
            Volver al servicio
          </button>
        </>
      ) : gone ? (
        <>
          <p className="inline-error" role="alert">
            Este servicio ya no está disponible.
          </p>
          <div className="form-actions">
            <button
              className="button"
              onClick={() => {
                onClose()
                navigate('/driver/services')
              }}
            >
              Ver otros servicios
            </button>
          </div>
        </>
      ) : (
        <>
          <InfoGrid
            items={[
              ['Origen', dispatch.service.pickup.address],
              ['Destino', dispatch.service.dropoff.address],
              ['Envío', amount(dispatch.paymentContext.deliveryFee)],
              ['Costo en créditos', creditCostLabel(dispatch.creditCost)],
            ]}
          />
          <CreditCheck cost={dispatch.creditCost} />
          <PaymentBlock
            payment={dispatch.paymentContext}
            collectionInstructions={dispatch.collectionInstructions}
            beforeTaking
          />
          <ActionForm
            initialDirty
            submitLabel="CONFIRMAR"
            cancelLabel="Volver"
            onCancel={onClose}
            onSubmit={async () => {
              if (dispatch.search && !searchAllowsTake(dispatch.search)) {
                setWaiting(
                  'Esperando actualización de Mandaria; la búsqueda no se ha confirmado como cerrada.',
                )
                await refreshDriverPortal(dispatch.id)
                return
              }
              if (!vehicleId)
                throw new ApiError(400, 'Elige el vehículo que vas a usar.')
              try {
                const fresh = await driverPortal.me()
                const r = await reception.get()
                const blocked =
                  categoryBlock(fresh.driverCategory) ??
                  (!ready(r)
                    ? 'La recepción no está READY. Revisa zona, turno y disponibilidad.'
                    : null)
                if (blocked || !fresh.independent?.canTakeServices) {
                  await refreshDriverPortal(dispatch.id)
                  throw new ApiError(
                    409,
                    blocked ?? 'El servidor no autoriza nuevas tomas.',
                  )
                }
                if (!user || user.role !== 'DRIVER')
                  throw new ApiError(403, 'Sesión DRIVER requerida.')
                await startIndependent(
                  {
                    actor: user.id,
                    dispatchId: dispatch.id,
                    operation: 'TAKE',
                  },
                  { vehicleId },
                )
              } catch (error) {
                if (
                  error instanceof ApiError &&
                  [
                    'DRIVER_CATEGORY_CONFLICT',
                    'DRIVER_CATEGORY_REVIEW_REQUIRED',
                  ].includes(error.code ?? '')
                )
                  await refreshDriverPortal(dispatch.id)
                if (
                  error instanceof ApiError &&
                  error.code === 'DISPATCH_RETRY_PENDING'
                ) {
                  setWaiting(errorMessage(error))
                  await refreshDriverPortal(dispatch.id)
                  return
                }
                // Someone else won the race: refresh and stop offering it.
                if (
                  error instanceof ApiError &&
                  [
                    'DISPATCH_ALREADY_CLAIMED',
                    'DISPATCH_EXPIRED',
                    'DISPATCH_CANCELLED',
                    'DISPATCH_RETAKE_NOT_ALLOWED',
                    'DISPATCH_NOT_OPEN_TO_INDEPENDENT',
                    'TAKE_CONFLICT',
                  ].includes(error.code ?? '')
                ) {
                  setGone(true)
                  await refreshDriverPortal(dispatch.id)
                  return
                }
                throw error
              }
              await refreshDriverPortal(dispatch.id)
              notify('Servicio tomado.')
              onClose()
              navigate('/driver/my-service')
            }}
          >
            {vehicles.isPending ? (
              <Loading />
            ) : vehicles.isError ? (
              <ErrorState error={vehicles.error} />
            ) : usable.length ? (
              <Field
                label="Vehículo"
                hint="Sólo tus vehículos activos. Mandaria vuelve a comprobarlo."
              >
                <select
                  value={vehicleId}
                  onChange={(event) => setVehicleId(event.target.value)}
                >
                  <option value="">Selecciona un vehículo</option>
                  {usable.map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicleLabel(vehicle)}
                    </option>
                  ))}
                </select>
              </Field>
            ) : (
              <Empty
                title="No tienes vehículos activos"
                description="Pide a Mandaria que registre o active un vehículo tuyo para poder tomar servicios."
              />
            )}
          </ActionForm>
        </>
      )}
    </Modal>
  )
}

export function MyServicePage() {
  return <DriverPortal>{(me) => <MyService me={me} />}</DriverPortal>
}
function MyService({ me }: { me: DriverSelf }) {
  const [selected, setSelected] = useState<string>()
  const rows = me.activeDeliveryAssignments ?? []
  const active =
    rows.find((row) => row.id === selected) ??
    rows[0] ??
    me.activeDeliveryAssignment
  return (
    <>
      {rows.length === 2 && (
        <section className="panel">
          <h2>Envíos activos (2/2)</h2>
          <p>
            Si ya vas hacia el domicilio, termina primero la entrega en curso.
          </p>
          <div className="panel-toolbar">
            {rows.map((row, index) => (
              <button
                key={row.id}
                className="button"
                type="button"
                aria-pressed={row.id === active?.id}
                disabled={row.id === active?.id}
                onClick={() => setSelected(row.id)}
              >
                {row.reference ?? 'Envío ' + (index + 1)}
              </button>
            ))}
          </div>
        </section>
      )}
      <SelectedService key={active?.id ?? 'empty'} active={active} />
    </>
  )
}
function SelectedService({
  active,
}: {
  active: DriverSelf['activeDeliveryAssignment']
}) {
  const busy = useExecutionBusy(active?.dispatchId ?? '')
  const query = useQuery({
    queryKey: driverKeys.dispatch(active?.dispatchId ?? 'none'),
    queryFn: ({ signal }) => driverPortal.get(active!.dispatchId, signal),
    enabled: !!active && active.mode === 'INDEPENDENT',
    staleTime: 0,
    refetchInterval: 15000,
  })
  const legacyDeliverable =
    query.isSuccess &&
    !query.isFetching &&
    !query.isError &&
    legacyProjection(query.data) &&
    query.data.deliveryConfirmation?.policy === 'NOT_REQUIRED' &&
    active?.trackingMode === 'LEGACY' &&
    !active.execution &&
    active?.mode === 'INDEPENDENT' &&
    query.data.takenByMe &&
    query.data.assignment?.id === active.id &&
    query.data.id === active.dispatchId
  const [releasing, setReleasing] = useState(false)
  const [delivering, setDelivering] = useState(false)
  return (
    <>
      <PageTitle
        title="Mi servicio"
        description="El servicio que estás ejecutando ahora."
      />
      <PortalTabs />
      {query.isSuccess && query.data.trackingMode === undefined && (
        <p role="alert" className="notice">
          No se confirmó el modo de seguimiento. No se permite cerrar este
          servicio.
        </p>
      )}
      {!active ? (
        <div className="panel">
          <Empty
            title="No tienes un servicio en curso"
            description="Toma uno de los servicios disponibles para empezar."
            action={
              <Link className="button" to="/driver/services">
                Ver servicios disponibles
              </Link>
            }
          />
        </div>
      ) : active.mode === 'FLEET' ? (
        <section className="panel">
          <h2>Servicio asignado por tu proveedor</h2>
          {active.execution && (
            <ExecutionProgress execution={active.execution} fleet />
          )}
          {active.shippingPayment != null ? (
            <ShippingPaymentBlock value={active.shippingPayment} />
          ) : (
            <CollectionInstructionsBlock
              value={active.collectionInstructions}
              collectionActionAllowed={
                active.execution
                  ? active.collectionActionAllowed === true
                  : undefined
              }
            />
          )}
          <p className="panel-note">
            La asignación la gestiona tu proveedor. Los avances y la entrega
            detallada se registran desde la app del repartidor.
          </p>
        </section>
      ) : query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <ErrorState
          error={query.error}
          retry={() => {
            void query.refetch()
          }}
        />
      ) : (
        <>
          <section className="panel" aria-labelledby="my-service">
            <div className="panel-toolbar">
              <h2 id="my-service">Servicio actual</h2>
              <Badge value="ACTIVE" label="En curso" />
            </div>
            <SearchStatus search={query.data.search} />
            <InfoGrid
              items={[
                ['Origen', query.data.service.pickup.address],
                ['Destino', query.data.service.dropoff.address],
                [
                  'Vehículo',
                  query.data.assignment
                    ? vehicleLabel(query.data.assignment.vehicle)
                    : '—',
                ],
                ['Envío', amount(query.data.paymentContext.deliveryFee)],
                [
                  'Créditos del servicio',
                  creditCostLabel(query.data.creditCost),
                ],
                [
                  'Tomado',
                  query.data.assignment
                    ? date(query.data.assignment.assignedAt)
                    : date(query.data.claimedAt),
                ],
                ...(query.data.service.pickup.contactName !== undefined
                  ? ([
                      [
                        'Contacto en origen',
                        query.data.service.pickup.contactName,
                      ],
                      [
                        'Teléfono',
                        <a
                          href={`tel:${(query.data.service.pickup.contactPhone ?? '').replace(/[^\d+]/g, '')}`}
                        >
                          {query.data.service.pickup.contactPhone}
                        </a>,
                      ],
                    ] as [string, ReactNode][])
                  : []),
              ]}
            />
            <div className="panel-body">
              <PaymentBlock
                payment={query.data.paymentContext}
                executionFields={query.data}
                collectionInstructions={
                  query.data.execution
                    ? query.data.collectionInstructions
                    : active.collectionInstructions !== undefined
                      ? active.collectionInstructions
                      : query.data.collectionInstructions
                }
              />
            </div>
            <div className="panel-body driver-service-actions">
              {legacyDeliverable && (
                <button
                  className="button full"
                  disabled={busy || query.isFetching}
                  onClick={() => setDelivering(true)}
                >
                  MARCAR COMO ENTREGADO
                </button>
              )}
              {query.data.trackingMode === 'DETAILED' &&
                !!query.data.execution &&
                query.data.execution.allowedActions.includes(
                  'ORDINARY_ASSIGNMENT_OPERATIONS',
                ) &&
                !query.data.execution.openIncidentId &&
                query.data.execution.activeAssignmentId === active.id &&
                query.data.execution.custodyStatus === 'NOT_COLLECTED' &&
                !['PICKED_UP', 'TO_DROPOFF', 'AT_DROPOFF'].includes(
                  query.data.execution.phase ?? '',
                ) &&
                query.data.shippingPayment?.evidenceStatus !== 'DECLARED' && (
                  <button
                    className="button secondary destructive full"
                    disabled={busy || query.isFetching}
                    onClick={() => setReleasing(true)}
                  >
                    LIBERAR SERVICIO
                  </button>
                )}
            </div>
            <p className="panel-note">
              Registra los hitos y confirma la entrega en el panel de ejecución.
              Se conservan los controles de custodia y cobro.
            </p>
          </section>
          {query.data.trackingMode === 'DETAILED' && query.data.execution && (
            <DriverExecutionActions
              dispatchId={query.data.id}
              e={query.data.execution}
              payment={query.data.shippingPayment}
            />
          )}
          {query.data.trackingMode === 'DETAILED' && (
            <ExecutionPanel
              scope={{ surface: 'driver', dispatchId: query.data.id }}
            />
          )}
          {releasing &&
            !query.isFetching &&
            query.data.trackingMode === 'DETAILED' &&
            !!query.data.execution &&
            query.data.execution.activeAssignmentId === active.id &&
            query.data.execution.custodyStatus === 'NOT_COLLECTED' &&
            !query.data.execution.openIncidentId &&
            !['PICKED_UP', 'TO_DROPOFF', 'AT_DROPOFF'].includes(
              query.data.execution.phase ?? '',
            ) &&
            query.data.shippingPayment?.evidenceStatus !== 'DECLARED' &&
            query.data.execution.allowedActions.includes(
              'ORDINARY_ASSIGNMENT_OPERATIONS',
            ) && (
              <ReleaseDialog
                dispatchId={query.data.id}
                onClose={() => setReleasing(false)}
              />
            )}
          {delivering && legacyDeliverable && (
            <DeliverDialog
              dispatch={query.data}
              onClose={() => setDelivering(false)}
            />
          )}
        </>
      )}
    </>
  )
}

/**
 * V1.11: the independent driver confirms the delivery from the portal. It sends no body, the
 * backend derives the driver from the token, and the close frees the driver and the vehicle.
 * It costs no credits: the charge made when taking the service is what the delivery pays.
 */
function DeliverDialog({
  dispatch,
  onClose,
}: {
  dispatch: DriverDispatch
  onClose: () => void
}) {
  const navigate = useNavigate()
  const notify = useFeedback()
  return (
    <Modal title="¿Confirmar entrega?" onClose={onClose}>
      <p className="modal-description">
        Confirma que realizaste la entrega al destino.
      </p>
      <p className="warning notice" role="note">
        <AlertTriangle size={16} aria-hidden="true" />
        Esta acción no se puede deshacer.
      </p>
      <InfoGrid
        items={[
          ['Origen', dispatch.service.pickup.address],
          ['Destino', dispatch.service.dropoff.address],
          [
            'Vehículo',
            dispatch.assignment
              ? vehicleLabel(dispatch.assignment.vehicle)
              : '—',
          ],
        ]}
      />
      <ActionForm
        initialDirty
        submitLabel="Confirmar entrega"
        cancelLabel="Cancelar"
        onCancel={onClose}
        onSubmit={async () => {
          const current = await driverPortal.get(dispatch.id)
          if (
            current.deliveryConfirmation?.policy !== 'NOT_REQUIRED' ||
            current.trackingMode !== 'LEGACY' ||
            !current.takenByMe ||
            current.assignment?.id !== dispatch.assignment?.id
          )
            throw Error('La ejecución cambió; actualiza antes de confirmar.')
          await driverPortal.deliver(dispatch.id)
          // The backend frees me and my vehicle: the portal reads that back before closing.
          await refreshDriverPortal(dispatch.id)
          notify('Servicio entregado.')
          onClose()
          navigate('/driver/services')
        }}
      >
        {null}
      </ActionForm>
    </Modal>
  )
}

function ReleaseDialog({
  dispatchId,
  onClose,
}: {
  dispatchId: string
  onClose: () => void
}) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const notify = useFeedback()
  const [reason, setReason] = useState<ReleaseReason>('CANNOT_COMPLETE')
  return (
    <Modal title="Liberar servicio" onClose={onClose}>
      <p className="warning notice" role="note">
        <AlertTriangle size={16} aria-hidden="true" />
        Si liberas este servicio, dejará de ser tuyo y volverá a estar
        disponible para otros repartidores y proveedores. No podrás volver a
        tomarlo.
      </p>
      <ActionForm
        initialDirty
        submitLabel="Liberar servicio"
        cancelLabel="Volver"
        onCancel={onClose}
        onSubmit={async (data) => {
          const raw = String(data.get('reasonDetail') ?? '').trim()
          if (
            reason === 'OTHER' &&
            (raw.length < REASON_DETAIL_MIN || raw.length > REASON_DETAIL_MAX)
          )
            throw new ApiError(
              400,
              `Describe el motivo con entre ${REASON_DETAIL_MIN} y ${REASON_DETAIL_MAX} caracteres.`,
            )
          if (!user || user.role !== 'DRIVER')
            throw new ApiError(403, 'Sesión DRIVER requerida.')
          await startIndependent(
            { actor: user.id, dispatchId, operation: 'RELEASE' },
            { reason, ...(raw ? { reasonDetail: raw } : {}) },
          )
          await refreshDriverPortal()
          notify('Servicio liberado.')
          onClose()
          navigate('/driver/services')
        }}
      >
        <fieldset className="reason-options">
          <legend>Motivo</legend>
          {releaseReasons.map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="releaseReason"
                value={value}
                checked={reason === value}
                onChange={() => setReason(value)}
              />
              {releaseReasonLabels[value]}
            </label>
          ))}
        </fieldset>
        {reason === 'OTHER' && (
          <Field
            label="Describe el motivo"
            hint={`Entre ${REASON_DETAIL_MIN} y ${REASON_DETAIL_MAX} caracteres. No incluyas datos personales.`}
          >
            <textarea
              name="reasonDetail"
              required
              maxLength={REASON_DETAIL_MAX}
              rows={3}
            />
          </Field>
        )}
      </ActionForm>
    </Modal>
  )
}

export function DriverVehiclesPage() {
  return (
    <DriverPortal showCategorySummary={false}>
      {(me) => <DriverVehicles me={me} />}
    </DriverPortal>
  )
}
function DriverVehicles({ me }: { me: DriverSelf }) {
  const query = useQuery({
    queryKey: driverKeys.vehicles,
    queryFn: ({ signal }) => driverPortal.vehicles(signal),
  })
  const records = query.isSuccess ? query.data : undefined
  const active = records?.filter((v) => v.status === 'ACTIVE').length
  return (
    <div className="reception-page vehicles-page">
      <header>
        <h1>Mis vehículos</h1>
        <p>
          Consulta tus vehículos propios y su estado actual. La aprobación
          documental, la disponibilidad y la habilitación para operar son
          requisitos separados.
        </p>
      </header>
      <PortalTabs />
      <div className="reception-statuses vehicles-summary" aria-live="polite">
        <section>
          <span>Vehículos registrados</span>
          <strong>{records?.length ?? '—'}</strong>
          <small>Tus unidades propias registradas</small>
        </section>
        <section>
          <span>Activos</span>
          <strong>{active ?? '—'}</strong>
          <small>El estado activo no sustituye los demás requisitos</small>
        </section>
        <section>
          <span>Otros estados</span>
          <strong>{records ? records.length - (active ?? 0) : '—'}</strong>
          <small>Consulta el estado de cada unidad</small>
        </section>
      </div>
      <div className="reception-columns vehicles-columns">
        <section
          className="reception-card vehicles-inventory"
          aria-labelledby="vehicles-inventory-title"
        >
          <div className="vehicles-toolbar">
            <h2 id="vehicles-inventory-title">
              <span className="reception-step">
                <Car size={20} aria-hidden="true" />
              </span>
              Tus unidades
            </h2>
            <button
              className="button secondary"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              <RefreshCw size={16} aria-hidden="true" />
              Actualizar
            </button>
          </div>
          {query.isPending ? (
            <Loading />
          ) : query.isError ? (
            <ErrorState
              error={query.error}
              retry={() => void query.refetch()}
            />
          ) : query.data.length ? (
            <ul className="vehicles-cards">
              {query.data.map((vehicle) => {
                const Icon =
                  vehicle.type === 'BICYCLE' || vehicle.type === 'MOTORCYCLE'
                    ? Bike
                    : vehicle.type === 'TRUCK' || vehicle.type === 'VAN'
                      ? Truck
                      : Car
                return (
                  <li key={vehicle.id}>
                    <div className="vehicles-card-header">
                      <span className="vehicles-icon">
                        <Icon aria-hidden="true" size={26} />
                      </span>
                      <div>
                        <h3>{vehicle.identifier}</h3>
                        <span className="vehicles-type">
                          {labels[vehicle.type] ?? vehicle.type}
                        </span>
                      </div>
                      <Badge value={vehicle.status} />
                    </div>
                    {vehicleDetail(vehicle) && (
                      <p className="vehicles-detail">
                        {vehicleDetail(vehicle)}
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="vehicles-empty">
              <Car size={40} aria-hidden="true" />
              <h3>No tienes vehículos registrados</h3>
              <p>
                Consulta el registro y la documentación de tus unidades en Mi
                verificación.
              </p>
              <Link className="button secondary" to="/driver/onboarding">
                Ver mi expediente
              </Link>
            </div>
          )}
        </section>
        <aside className="reception-aside vehicles-aside">
          <CategorySummary value={me.driverCategory} />
          <section className="reception-card vehicles-documentation">
            <FileCheck size={28} aria-hidden="true" />
            <h2>Verificación de tus unidades</h2>
            <p>
              Consulta tus expedientes, requisitos y evidencias en Mi
              verificación. Cargar documentos no activa automáticamente un
              vehículo.
            </p>
            <Link className="button" to="/driver/onboarding">
              Ir a Mi verificación
            </Link>
          </section>
          <section className="reception-card">
            <h2>Antes de operar</h2>
            <p>
              Sólo puedes operar con un vehículo activo. El servidor vuelve a
              comprobar los requisitos vigentes.
            </p>
            <p>
              Esta lista corresponde a tus vehículos propios. No incluye
              unidades de la flotilla.
            </p>
            <small>
              Los servicios se consultan y gestionan desde la app Driver.
            </small>
          </section>
        </aside>
      </div>
    </div>
  )
}

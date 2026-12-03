import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Badge, Confirm, ErrorState, Loading } from '../components/ui'
import { Notice, Panel, SummaryList } from '../components/design'
import { useFeedback } from '../components/feedback-context'
import { useAuth } from '../auth/context'
import { date } from '../utils/format'
import { modeNames } from './mode-names'
import { fleetAdmin } from './service'
import type { OperationMode } from './types'

const names = modeNames
const badges: Record<OperationMode, string> = {
  DRIVER_TAKE: 'ACTIVE',
  PAUSED: 'SUSPENDED',
}
const now: Record<OperationMode, string> = {
  DRIVER_TAKE:
    'Cada conductor se conecta, recibe ofertas y toma servicios en la app con la unidad que le asignó su flotilla. Los créditos salen de la cuenta de la flotilla. El dueño puede dar de baja conductores y un conductor puede pedir su salida.',
  PAUSED:
    'Nadie de la flotilla toma servicios nuevos. Quien tenga uno en curso puede terminarlo o liberarlo.',
}
const effect: Record<OperationMode, string> = {
  DRIVER_TAKE:
    'Los conductores de esta flotilla podrán conectarse y tomar servicios por su cuenta, con cargo a los créditos de la flotilla. También se habilitan la baja de conductores por el dueño y la salida voluntaria del conductor, que no se pueden deshacer.',
  PAUSED:
    'Los conductores de esta flotilla dejarán de recibir y tomar servicios nuevos. Los servicios en curso se pueden terminar o liberar.',
}
const actions: Record<OperationMode, string> = {
  DRIVER_TAKE: 'Activar toma directa',
  PAUSED: 'Pausar la flotilla',
}

/** SUPER_ADMIN: reads and changes how a fleet operates (backend fleet contract 2.0.0). */
export function FleetOperationModePanel({
  providerId,
}: {
  providerId: string
}) {
  const { user } = useAuth()
  const client = useQueryClient()
  const notify = useFeedback()
  const [target, setTarget] = useState<OperationMode | null>(null)
  const key = ['fleet-admin-mode', user?.id, providerId]
  const query = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => fleetAdmin.mode(providerId, signal),
    enabled: user?.role === 'SUPER_ADMIN',
    staleTime: 0,
    gcTime: 0,
    retry: false,
  })
  if (user?.role !== 'SUPER_ADMIN') return null
  const data = query.data
  const known = data && data.operationMode in names
  const busy =
    data?.operationMode === 'PAUSED' &&
    data.inProgress.claimedDispatches +
      data.inProgress.activeAssignments +
      data.inProgress.openIncidents >
      0
  return (
    <Panel
      title="Modo de operación de la flotilla"
      description="Decide si los conductores de la flotilla toman servicios desde la app o si la flotilla queda en pausa. Se cambia flotilla por flotilla."
      actions={
        <button
          className="button secondary small"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          Actualizar
        </button>
      }
    >
      <div className="panel-body">
        {query.isPending ? (
          <Loading />
        ) : query.isError ? (
          <ErrorState error={query.error} retry={() => void query.refetch()} />
        ) : !known ? (
          <Notice tone="warning">
            Modo de operación desconocido. No se ofrecen cambios desde esta
            pantalla.
          </Notice>
        ) : (
          <>
            <SummaryList
              items={[
                [
                  'Modo actual',
                  <Badge
                    value={badges[data.operationMode]}
                    label={names[data.operationMode]}
                  />,
                ],
                [
                  'Último cambio',
                  data.updatedAt
                    ? date(data.updatedAt)
                    : 'Nunca se ha cambiado',
                ],
                ['Servicios en curso', data.inProgress.claimedDispatches],
                ['Asignaciones activas', data.inProgress.activeAssignments],
                ['Incidencias abiertas', data.inProgress.openIncidents],
              ]}
            />
            <p>{now[data.operationMode]}</p>
            {busy && (
              <Notice tone="warning">
                Hay trabajo en curso. El servidor no permite reactivar la
                flotilla hasta que termine.
              </Notice>
            )}
            <div className="row-actions">
              {data.allowedModes
                .filter((mode) => mode in names)
                .map((mode) => (
                  <button
                    key={mode}
                    className={
                      mode === 'DRIVER_TAKE' ? 'button' : 'button secondary'
                    }
                    disabled={query.isFetching}
                    onClick={() => setTarget(mode)}
                  >
                    {actions[mode]}
                  </button>
                ))}
            </div>
          </>
        )}
      </div>
      {target && data && (
        <Confirm
          title={actions[target]}
          description={effect[target]}
          label={actions[target]}
          onClose={() => setTarget(null)}
          onConfirm={async () => {
            try {
              await fleetAdmin.setMode(providerId, {
                requestId: crypto.randomUUID(),
                expectedRevision: data.revision,
                mode: target,
              })
              notify('Modo de operación actualizado.')
            } finally {
              // Success or refusal, the panel shows what the server holds now.
              await client.invalidateQueries({ queryKey: key })
            }
          }}
        />
      )}
    </Panel>
  )
}

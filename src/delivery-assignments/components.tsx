import { Badge, Empty, InfoGrid } from '../components/ui'
import { date } from '../utils/format'
import { assignmentStatusLabels, endReasonLabels, vehicleLabel } from './format'
import type { DeliveryAssignment } from './types'

/**
 * Read-only views of a service's assignments. Assigning, reassigning and cancelling from the web
 * were retired with the owner dispatch (fleet contract 2.0.0): drivers take, release and deliver.
 */
export function AssignmentBadge({
  status,
}: {
  status: DeliveryAssignment['status']
}) {
  return <Badge value={status} label={assignmentStatusLabels[status]} />
}

/** Newest first, exactly as the backend returns it; the ACTIVE one is marked as current. */
export function AssignmentHistory({
  assignments,
  emptyDescription = 'Todavía no se ha asignado un repartidor a este servicio.',
}: {
  assignments: DeliveryAssignment[]
  emptyDescription?: string
}) {
  if (!assignments.length)
    return <Empty title="Sin asignaciones" description={emptyDescription} />
  return (
    <ol className="assignment-history">
      {assignments.map((item) => (
        <li
          key={item.id}
          className={`assignment-entry ${item.status === 'ACTIVE' ? 'current' : ''}`}
        >
          <div className="assignment-heading">
            <strong>{item.driver.name}</strong>
            <span className="muted">{vehicleLabel(item.vehicle)}</span>
            <AssignmentBadge status={item.status} />
            {item.status === 'ACTIVE' && (
              <span className="tag">Asignación vigente</span>
            )}
          </div>
          <InfoGrid
            items={[
              ['Asignado', date(item.assignedAt)],
              ...(item.endedAt
                ? ([['Terminó', date(item.endedAt)]] as [string, string][])
                : []),
              ...(item.endReason
                ? ([['Motivo', endReasonLabels[item.endReason]]] as [
                    string,
                    string,
                  ][])
                : []),
              ...(item.endReasonDetail
                ? ([['Detalle', item.endReasonDetail]] as [string, string][])
                : []),
            ]}
          />
        </li>
      ))}
    </ol>
  )
}

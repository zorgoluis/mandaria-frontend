import { useResolutionMarkers } from '../execution/reconciliation-store'
export function HistoricalOperationsNotice() {
  const r = useResolutionMarkers()
  return r.unavailable || r.markers.length ? (
    <p className="notice" role="alert">
      Hay referencias de operaciones detalladas del entorno anterior. Este
      backend main no puede reconciliarlas. Se conservan los marcadores: vuelve
      al entorno de origen con la cuenta iniciadora; no repitas ni cierres la
      operación aquí.
    </p>
  ) : null
}

import { api } from '../services/api'
import { queryString } from '../services/query'
import { ApiError } from '../services/errors'
import type {
  AdminOperationMode,
  FleetFilters,
  FleetPage,
  OperationContext,
  OperationModeCommand,
  Spending,
  SpendingCommand,
} from './types'

const path = (route: string, providerId: string) =>
  `/provider/${route}?${queryString({ providerId })}`
const modePath = (providerId: string) =>
  `/admin/providers/${encodeURIComponent(providerId)}/fleet-operation-mode`
const modeErrors: Record<string, string> = {
  DRIVER_BUSY:
    'La flotilla tiene servicios reclamados, asignaciones activas o incidencias abiertas. Espera a que terminen antes de cambiar a este modo.',
  PROVIDER_MODE_CHANGED:
    'Ese cambio de modo ya no está permitido desde el modo actual. Actualiza y revisa las opciones.',
  REVISION_CONFLICT:
    'Otra persona cambió el modo de esta flotilla. Actualiza y revisa antes de volver a intentarlo.',
  FLEET_OPERATION_FORBIDDEN:
    'Sólo administración general puede cambiar el modo de operación.',
}
/** SUPER_ADMIN only: the switch of the unified driver experience, fleet by fleet. */
export const fleetAdmin = {
  mode: (providerId: string, signal?: AbortSignal) =>
    api<AdminOperationMode>(modePath(providerId), 'GET', undefined, signal),
  setMode: (providerId: string, body: OperationModeCommand) =>
    api<{ operationMode: string; revision: string }>(
      modePath(providerId),
      'PUT',
      body,
    ).catch((error: unknown) => {
      if (error instanceof ApiError && error.code && modeErrors[error.code])
        throw new ApiError(
          error.status,
          modeErrors[error.code],
          error.code,
          [],
          error.requestId,
        )
      throw error
    }),
}
export const fleet = {
  context: (providerId: string, signal?: AbortSignal) =>
    api<OperationContext>(
      path('fleet-operation-context', providerId),
      'GET',
      undefined,
      signal,
    ),
  spending: (providerId: string, driverId: string, signal?: AbortSignal) =>
    api<Spending>(
      path(
        `drivers/${encodeURIComponent(driverId)}/fleet-spending`,
        providerId,
      ),
      'GET',
      undefined,
      signal,
    ),
  setSpending: (providerId: string, driverId: string, body: SpendingCommand) =>
    api<Spending>(
      path(
        `drivers/${encodeURIComponent(driverId)}/fleet-spending`,
        providerId,
      ),
      'PUT',
      body,
    ),
  services: (
    providerId: string,
    filters: FleetFilters,
    pageToken?: string,
    dispatchId?: string,
    signal?: AbortSignal,
  ) => {
    // Explicit allowlist: never forward legacy pagination or operational parameters.
    const { from, to, status, driverId, vehicleId } = filters
    return api<FleetPage>(
      `/provider/fleet-services${dispatchId ? `/${encodeURIComponent(dispatchId)}` : ''}?${queryString({ providerId, from, to, status, driverId, vehicleId, pageToken })}`,
      'GET',
      undefined,
      signal,
    ).catch((error: unknown) => {
      // History shares the backend economic-token parser. Preserve its actual code/status.
      if (
        pageToken &&
        error instanceof ApiError &&
        error.code === 'ECONOMIC_CONTEXT_CHANGED'
      ) {
        throw new ApiError(
          error.status,
          'No se pudo validar el cursor del historial. Refresca el historial para volver al inicio.',
          error.code,
          [],
          error.requestId,
        )
      }
      throw error
    })
  },
}

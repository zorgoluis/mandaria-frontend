import { api } from '../services/api'
import { scopedPath } from '../logistics/service'
import type { Page } from '../types/api'
import type {
  Vehicle,
  VehicleInput,
  VehicleFilters,
  Scope,
} from '../logistics/types'
export const vehicles = {
  list: (scope: Scope, filters: VehicleFilters, signal?: AbortSignal) =>
    api<Page<Vehicle>>(
      scopedPath(scope, 'vehicles', { ...filters }),
      'GET',
      undefined,
      signal,
    ),
  get: (scope: Scope, id: string, signal?: AbortSignal) =>
    api<Vehicle>(
      scopedPath(scope, `vehicles/${encodeURIComponent(id)}`),
      'GET',
      undefined,
      signal,
    ),
  create: (scope: Scope, data: VehicleInput) =>
    api<Vehicle>(scopedPath(scope, 'vehicles'), 'POST', data),
  /** Owner only (fleet contract 2.0.0): INACTIVE and the current pairing ends; refused in service. */
  deactivate: (scope: Scope, id: string) =>
    api<Vehicle>(
      scopedPath(scope, `vehicles/${encodeURIComponent(id)}/deactivate`),
      'POST',
    ),
  /** Owner only: back to ACTIVE; the pairing is not restored. */
  activate: (scope: Scope, id: string) =>
    api<Vehicle>(
      scopedPath(scope, `vehicles/${encodeURIComponent(id)}/activate`),
      'POST',
    ),
  update: (scope: Scope, id: string, data: Partial<VehicleInput>) =>
    api<Vehicle>(
      scopedPath(scope, `vehicles/${encodeURIComponent(id)}`),
      'PATCH',
      data,
    ),
}

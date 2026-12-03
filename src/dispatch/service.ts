import { api } from '../services/api'
import { queryString } from '../services/query'
import type { Page } from '../types/api'
import type { AdminDispatch, AdminDispatchFilters } from './types'

const withQuery = (
  path: string,
  params: Record<string, string | number | undefined>,
) => {
  const query = queryString(params)
  return query ? `${path}?${query}` : path
}
/**
 * SUPER_ADMIN, read-only audit. There is no admin claim or release in the API, and the owner
 * dispatch routes were retired (fleet contract 2.0.0): the fleet's drivers take the services.
 */
export const adminDispatches = {
  list: (filters: AdminDispatchFilters, signal?: AbortSignal) =>
    api<Page<AdminDispatch>>(
      withQuery('/admin/dispatches', { ...filters }),
      'GET',
      undefined,
      signal,
    ),
  get: (id: string, signal?: AbortSignal) =>
    api<AdminDispatch>(
      `/admin/dispatches/${encodeURIComponent(id)}`,
      'GET',
      undefined,
      signal,
    ),
}

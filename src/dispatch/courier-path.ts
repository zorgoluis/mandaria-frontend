import { queryString } from '../services/query'
export const adminFields = [
  'integrationClientId',
  'restaurantId',
  'branchId',
  'providerId',
] as const
export function callPath(
  provider: string | null,
  filters: Record<string, string>,
  page: number,
) {
  const { folio, status, from, to } = filters
  const params: Record<string, string | number | undefined> = {
    page,
    folio,
    status,
    from: from ? new Date(from + 'T00:00:00-06:00').toISOString() : undefined,
    to: to ? new Date(to + 'T23:59:59.999-06:00').toISOString() : undefined,
  }
  if (provider !== null) {
    if (!provider) throw new Error('Flotilla requerida')
    params.providerId = provider
  } else for (const field of adminFields) params[field] = filters[field]
  return (
    '/' +
    (provider === null ? 'admin' : 'provider') +
    '/courier-calls?' +
    queryString(params)
  )
}

/** Only an explicit LEGACY projection can authorize the old completion route. */
export function legacyProjection(value: {
  trackingMode?: unknown
  execution?: unknown
  collectionActionAllowed?: unknown
  advanceToOriginAllowed?: unknown
  access?: string
  status?: string
  assignment?: unknown
  service?: unknown
  deliveredAt?: unknown
}) {
  const service = value.service
  const completeService =
    typeof service === 'object' &&
    service !== null &&
    'pickup' in service &&
    service.pickup !== null &&
    'dropoff' in service &&
    service.dropoff !== null &&
    'route' in service &&
    service.route !== null &&
    'packages' in service &&
    Array.isArray(service.packages)
  return (
    value.trackingMode === 'LEGACY' &&
    value.access === 'OWNER' &&
    value.status === 'CLAIMED' &&
    value.execution === undefined &&
    value.collectionActionAllowed === undefined &&
    value.advanceToOriginAllowed === undefined &&
    value.assignment !== undefined &&
    completeService &&
    value.deliveredAt === null
  )
}

import { createContext, useContext } from 'react'
import type { OperationContext } from './types'
export const FleetContext = createContext<OperationContext | null>(null)
/** Unknown modes grant nothing; in both known modes the owner only manages and observes. */
export function allows(
  context: OperationContext | null,
  capability: keyof OperationContext['capabilities'],
) {
  if (!context || !['DRIVER_TAKE', 'PAUSED'].includes(context.operationMode))
    return false
  return context.capabilities[capability] === true
}
export function useFleetPermission(
  capability: keyof OperationContext['capabilities'],
) {
  return allows(useContext(FleetContext), capability)
}

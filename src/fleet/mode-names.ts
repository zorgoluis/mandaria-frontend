import type { OperationMode } from './types'

/** Names shown to people; the wire value never reaches the screen. */
export const modeNames: Record<OperationMode, string> = {
  ADMIN_DISPATCH: 'El dueño toma y asigna',
  DRAINING: 'En transición (sin tomas nuevas del dueño)',
  DRIVER_TAKE: 'Los conductores toman por su cuenta',
  PAUSED: 'En pausa',
}

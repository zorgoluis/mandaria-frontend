import type { OperationMode } from './types'

/** Names shown to people; the wire value never reaches the screen. */
export const modeNames: Record<OperationMode, string> = {
  DRIVER_TAKE: 'Los conductores toman por su cuenta',
  PAUSED: 'En pausa',
}

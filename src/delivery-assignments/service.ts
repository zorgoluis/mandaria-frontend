import { api } from '../services/api'
import type { AdminDeliveryAssignment } from './types'

/**
 * SUPER_ADMIN, read-only audit. There is no administrative assign, reassign or cancel, and the
 * owner's assignment routes were retired with the owner dispatch (fleet contract 2.0.0).
 */
export const adminAssignments = {
  history: (dispatchId: string, signal?: AbortSignal) =>
    api<AdminDeliveryAssignment[]>(
      `/admin/dispatches/${encodeURIComponent(dispatchId)}/assignments`,
      'GET',
      undefined,
      signal,
    ),
}

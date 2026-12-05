export const assignmentKeys = {
  all: ['delivery-assignments'] as const,
  admin: (dispatchId: string) =>
    ['delivery-assignments', 'admin', dispatchId] as const,
}

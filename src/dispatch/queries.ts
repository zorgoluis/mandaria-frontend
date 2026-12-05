export const dispatchKeys = {
  all: ['dispatches'] as const,
  adminList: (filters: object) =>
    ['dispatches', 'admin', 'list', filters] as const,
  adminDetail: (id: string) => ['dispatches', 'admin', 'detail', id] as const,
}

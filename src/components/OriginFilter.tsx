import { useQuery } from '@tanstack/react-query'
import { integrations } from '../integrations/service'

type Selection = { origin: string; integrationClientId: string }

export function OriginFilter({
  origin,
  integrationClientId,
  onChange,
}: Selection & { onChange: (selection: Selection) => void }) {
  const clients = useQuery({
    queryKey: ['integrations'],
    queryFn: ({ signal }) => integrations.list(signal),
  })
  const coita = clients.data?.find((c) => c.code === 'COITA_EATS')
  const known = clients.data?.some((c) => c.id === integrationClientId)
  return (
    <>
      <select
        aria-label="Filtrar por origen"
        value={origin || integrationClientId}
        onChange={(e) => {
          const value = e.target.value
          const named = value === 'MANDARIA' || value === 'COITA_EATS'
          onChange({
            origin: named ? value : '',
            integrationClientId: named ? '' : value,
          })
        }}
      >
        <option value="">Todos los orígenes</option>
        <option value="MANDARIA">Mandaria</option>
        <option
          value={
            origin === 'COITA_EATS' ? 'COITA_EATS' : (coita?.id ?? 'COITA_EATS')
          }
        >
          Coita Eats
        </option>
        {integrationClientId && !known && (
          <option value={integrationClientId}>Integración seleccionada</option>
        )}
        {clients.data
          ?.filter((c) => c !== coita)
          .map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
      </select>
      {clients.isError && (
        <small className="muted">
          No fue posible cargar las demás integraciones.
        </small>
      )}
    </>
  )
}

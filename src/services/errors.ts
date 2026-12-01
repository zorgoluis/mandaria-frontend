export class ApiError extends Error {
  retryAfterMs = 0
  status: number
  /** Stable backend code (DomainException), e.g. OUT_OF_SERVICE_AREA. Never shown raw. */
  code: string | null
  /** Raw backend validation strings. Never rendered verbatim; translate before display. */
  details: string[]
  /** Backend correlation identifier; retained without rendering raw error bodies. */
  requestId: string | null
  constructor(
    status: number,
    message: string,
    code: string | null = null,
    details: string[] = [],
    requestId: string | null = null,
  ) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
    this.requestId = requestId
  }
}
export function normalizeError(status: number, body: unknown): ApiError {
  const messages: Record<number, string> = {
    0: 'No se pudo conectar con Mandaria. Comprueba tu conexión e inténtalo de nuevo.',
    400: 'Revisa los campos del formulario y sus valores permitidos.',
    401: 'La sesión expiró o las credenciales no son válidas. Inicia sesión nuevamente.',
    403: 'No tienes permisos para consultar o modificar este recurso.',
    404: 'El recurso solicitado ya no está disponible.',
    409: 'La operación entra en conflicto con el estado actual. Revisa el código, las asociaciones y el estado.',
    422: 'La configuración no es válida todavía. Revisa los datos marcados.',
    410: 'El recurso ya no está disponible.',
    429: 'Demasiados intentos. Intenta nuevamente más tarde.',
    503: 'Un servicio necesario no está disponible en este momento. Inténtalo más tarde.',
  }
  // V1.6: DomainException codes are stable machine values; they translate exactly.
  const codes: Record<string, string> = {
    ADMIN_REPORT_RANGE_INVALID:
      'Elige fechas válidas y un periodo máximo de un año calendario.',
    ADMIN_REPORT_EXPORT_LIMIT:
      'La exportación supera 10 000 conductores o cuentas. Acota los filtros para descargarla completa.',
    ADMIN_REPORT_MIGRATION_REQUIRED:
      'Los reportes todavía no están habilitados en este entorno.',
    INDEPENDENT_ATTEMPT_CLOSED:
      'La clave se cerró sin efectos. Consulta el recibo original antes de preparar otra intención.',
    INDEPENDENT_RELEASE_LEGACY_UNSUPPORTED:
      'La liberación con recibo requiere ejecución detallada. Consulta la resolución autorizada del servicio.',
    // Backend 1.18.0: «Comprar» without a return to the store (PURCHASE_NO_RETURN_ENABLED).
    PURCHASE_RETURN_NOT_ALLOWED:
      'Este «Comprar» ya se recogió y no se devuelve a la tienda. Registra un reintento si el cliente lo pidió o ciérralo como no entregado.',
    PURCHASE_RESOLUTION_NOT_APPLICABLE:
      'El reintento y el cierre como no entregado no están disponibles para este servicio en este entorno.',
    PURCHASE_RETRY_ALREADY_USED:
      'Este mandadito ya tuvo su único reintento. Ciérralo como no entregado.',
    PURCHASE_RETRY_EXPIRED:
      'Pasó más de 1 día desde la primera incidencia: ya no se puede reintentar. Ciérralo como no entregado.',
    PURCHASE_CLOSE_TOO_EARLY:
      'Todavía no se puede cerrar como no entregado: espera a que el reintento ocurra o a que venza el día desde la primera incidencia.',
    REVISION_CONFLICT:
      'Otra operación cambió la revisión. Actualiza y revisa antes de preparar una nueva intención.',
    ZONE_NOT_ALLOWED:
      'Esta zona no está autorizada para tu perfil. Actualiza las zonas propias o solicita revisión administrativa.',
    SHIFT_EXPIRED:
      'El turno venció. Consulta la recepción e inicia otro turno explícitamente.',
    SHIFT_ALREADY_ACTIVE:
      'Ya existe un turno vigente. Actualiza y revisa si corresponde renovarlo.',
    RECEPTION_CHANGED:
      'La recepción cambió. Actualiza la fotografía de ofertas antes de continuar.',
    CURSOR_EXPIRED:
      'La consulta de ofertas venció. Actualiza para obtener una fotografía nueva.',
    SNAPSHOT_EXPIRED:
      'La fotografía de ofertas venció. Actualiza desde la primera página.',
    DRIVER_CATEGORY_CONFLICT:
      'La categoría vigente impide esta operación. Actualiza el contexto; no hay conversión automática.',
    DRIVER_CATEGORY_REVIEW_REQUIRED:
      'La categoría requiere conciliación administrativa. Se conservan servicios e historial.',
    DRIVER_CATEGORY_SELECTION_REMOVED:
      'La categoría ya no se elige por modalidad. Consulta el contexto vigente.',
    CATEGORY_RESOLUTION_REASON_REQUIRED:
      'Escribe un motivo explícito para resolver el perfil legado.',
    BUSINESS_APPROVAL_REQUIRED:
      'Negocio requiere una solicitud y aprobación administrativa. No puedes activar ese acceso desde el perfil.',
    BUSINESS_REVIEW_REQUIRED:
      'Tu cuenta Negocio requiere revisión antes de generar nueva demanda.',
    BUSINESS_ACCESS_RESTRICTED:
      'El acceso Negocio está restringido; tus servicios comprometidos conservan las operaciones autorizadas.',
    BUSINESS_APPLICATION_REVISION_CONFLICT:
      'La solicitud cambió. Consulta su estado vigente antes de preparar una nueva intención.',
    BUSINESS_APPLICATION_NOT_PENDING:
      'La solicitud ya no está pendiente. Consulta su resolución vigente.',
    BUSINESS_REAPPLICATION_REQUIRES_ADMIN:
      'Sólo SUPER_ADMIN puede habilitar una nueva solicitud después de una revocación.',
    BUSINESS_ACCESS_ALREADY_ACTIVE:
      'La cuenta ya tiene acceso Negocio activo. Consulta el estado actual.',
    BUSINESS_APPLICATION_PENDING:
      'Ya existe una solicitud Negocio pendiente en esta cuenta.',
    BUSINESS_GRANT_NOT_ACTIVE:
      'El acceso que intentas revocar ya no está activo. Consulta el estado actual.',
    BUSINESS_REAPPLICATION_NOT_BLOCKED:
      'La readmisión ya no está bloqueada. Consulta el estado actual.',
    BUSINESS_REVOCATION_MISMATCH:
      'La revocación cambió. No se habilitó la readmisión; consulta el acceso actual.',
    BUSINESS_ATTEMPT_CLOSED:
      'El intento original quedó cerrado. Consulta su recibo antes de preparar otra intención.',
    BUSINESS_RATE_LIMITED:
      'Se alcanzó el límite técnico de solicitudes y retiros. Respeta Retry-After; no se reenviará automáticamente.',

    COMMAND_ATTEMPT_CLOSED:
      'La clave original fue cerrada. Consulta el recibo antes de preparar explícitamente otra intención; no reenvíes este comando.',
    COMMAND_ATTEMPT_SCOPE_CONFLICT:
      'La clave pertenece a otra operación o referencia. Conserva el marcador y solicita revisión.',
    CUSTOMER_ADMISSION_DISABLED:
      'El registro de nuevos clientes está deshabilitado.',
    CUSTOMER_CONTACT_NOT_VERIFIED:
      'Verifica el correo de tu cuenta antes de continuar.',
    CUSTOMER_ACCESS_DENIED:
      'Se requiere un perfil cliente propio, activo y verificado.',
    CUSTOMER_ACTIVE_REQUEST_LIMIT:
      'Ya tienes una solicitud activa. Continúala antes de iniciar otra.',
    CUSTOMER_ACTIVE_REQUESTS:
      'El cambio de tipo requiere cerrar las solicitudes activas.',
    PROFILE_REVISION_CONFLICT:
      'El perfil cambió. Consulta la revisión actual antes de modificarlo.',
    PROFILE_ALREADY_EXISTS:
      'Tu cuenta ya tiene un perfil cliente. Consulta el perfil actual.',
    SHIPPING_POLICY_CHANGED:
      'La política de envío cambió. Consulta tus solicitudes antes de renovar la precotización.',
    SHIPPING_POLICY_REVISION_CONFLICT:
      'Otro administrador modificó la política. Consulta la revisión vigente.',
    SHIPPING_PAYER_NOT_ALLOWED:
      'Este pagador no está permitido para tu cuenta.',
    SHIPPING_PAYER_CONTACT_REQUIRED:
      'Indica quién pagará el envío en recogida y su contacto.',
    SHIPPING_TERMS_MISMATCH:
      'Los términos no coinciden. Consulta los términos finales de la solicitud.',
    CUSTOMER_AUTHORIZATION_MISMATCH:
      'El consentimiento no corresponde a esta cotización. Revisa sus condiciones.',
    ACCESS_TOKEN_INVALID:
      'El enlace es inválido o ya fue utilizado. Intenta iniciar sesión o recuperar tu acceso.',
    ACCESS_TOKEN_EXPIRED: 'El enlace venció. Solicita otro enlace.',
    VERIFICATION_DOCUMENTS_PENDING:
      'Faltan documentos requeridos con formato validado. Revisa las categorías del expediente y completa las cargas pendientes.',
    VERIFICATION_REVIEW_REQUIRED:
      'La identidad o unidad requiere revisión documental antes de una nueva asignación. Consulta Verificación documental.',
    VERIFICATION_REVALIDATION_REQUIRED:
      'Los datos cambiaron desde la aprobación. Presenta una nueva revisión documental antes de asignar.',
    VERIFICATION_EXPIRED:
      'La aprobación documental venció. Renueva el expediente correspondiente.',
    VERIFICATION_TEST_RECEIPT_NOT_OPERATIONAL:
      'El comprobante es de prueba y no habilita operaciones en este entorno.',
    TERMS_ACCEPTANCE_REQUIRED:
      'Falta aceptación vigente del conductor o representante. Cada persona debe aceptar con su propia cuenta en Verificación documental.',
    VERIFICATION_VEHICLE_CLASSIFICATION_REQUIRED:
      'La unidad requiere clasificación antes de su aprobación y asignación.',
    LICENSE_REQUIRED:
      'Falta una licencia aprobada del conductor para esta unidad motorizada.',
    LICENSE_EXPIRED:
      'La licencia venció. Presenta una nueva revisión de identidad y licencia.',
    LICENSE_CATEGORY_MISMATCH:
      'La licencia aprobada no cubre este tipo de vehículo. Revisa el expediente del conductor.',
    EXECUTION_CONFLICT:
      'La asignación o revisión cambió. Consulta el progreso vigente.',
    EXECUTION_TRANSITION_INVALID:
      'El avance no corresponde a la siguiente fase permitida.',
    CUSTODY_OPERATION_FORBIDDEN:
      'Esta operación no está permitida bajo la custodia actual.',
    CUSTODY_INCIDENT_REQUIRED:
      'Registra una incidencia para resolver esta situación de custodia.',
    CUSTODY_INCIDENT_OPEN:
      'Existe una incidencia abierta. Custodia y recursos siguen retenidos.',
    INCIDENT_ALREADY_OPEN: 'Ya existe una incidencia abierta para el servicio.',
    INCIDENT_ALREADY_RESOLVED:
      'Otro administrador ya resolvió esta incidencia.',
    IDEMPOTENCY_KEY_REUSED:
      'La clave ya corresponde a otra operación. No se volvió a aplicar; consulta el estado y concilia el registro.',
    CUSTODY_RECIPIENT_NOT_ELIGIBLE:
      'El receptor ya no es elegible o sus recursos están ocupados. Actualiza los candidatos.',
    SERVICE_ZONE_CODE_EXISTS: 'Ya existe una zona de servicio con ese código.',
    SERVICE_ZONE_NOT_EDITABLE:
      'Desactiva la zona antes de reemplazar su cobertura.',
    SERVICE_ZONE_OVERLAP:
      'La cobertura toca o se superpone con otra zona activa. Ajusta el área antes de activarla.',
    SERVICE_ZONE_AMBIGUOUS:
      'El punto pertenece a más de una zona activa. Revisa las coberturas.',
    RATE_PLAN_NOT_EDITABLE:
      'Sólo las versiones en borrador pueden editarse. Crea una nueva versión a partir de la activa.',
    RATE_PLAN_NOT_ACTIVATABLE: 'Sólo una versión en borrador puede activarse.',
    RATE_PLAN_NOT_ACTIVE: 'Sólo una versión activa puede desactivarse.',
    RATE_PLAN_INVALID:
      'Las bandas de la tarifa no son válidas todavía. Revisa los rangos y precios.',
    RATE_PLAN_CONFLICT:
      'Otra persona cambió esta tarifa al mismo tiempo. Vuelve a cargar e inténtalo de nuevo.',
    // V1.10 credits. Credits are a Mandaria unit of consumption, never money.
    CREDIT_ACCOUNT_NOT_FOUND:
      'Esta cuenta de créditos no existe en Mandaria. No es un saldo en cero.',
    CREDIT_ACCOUNT_UNAVAILABLE:
      'La cuenta de créditos no está disponible en este momento. Inténtalo de nuevo.',
    INSUFFICIENT_CREDITS:
      'No hay créditos suficientes para este movimiento. Registra una recarga antes de continuar.',
    CREDIT_BALANCE_LIMIT:
      'El saldo superaría el máximo permitido por Mandaria. Ajusta la cantidad de créditos.',
    CREDIT_IDEMPOTENCY_CONFLICT:
      'Ya se registró otro movimiento con esa clave. Vuelve a cargar la cuenta antes de repetirlo.',
    CREDIT_MOVEMENT_CONFLICT:
      'Otro movimiento cambió la cuenta al mismo tiempo. Vuelve a intentarlo.',
    CREDIT_SNAPSHOT_UNAVAILABLE:
      'Este servicio no tiene costo en créditos registrado. Contacta a Mandaria.',
    CREDIT_POLICY_UNAVAILABLE:
      'No existe una política de créditos vigente para esa combinación. Créala antes de continuar.',
    CREDIT_POLICY_EXISTS:
      'Esa combinación ya tiene una política. Crea una nueva versión desde la vigente.',
    CREDIT_POLICY_VERSION_CONFLICT:
      'Esta versión ya fue reemplazada por otra. Vuelve a cargar la política vigente e inténtalo de nuevo.',
    CREDIT_COST_OUT_OF_RANGE:
      'El costo calculado queda fuera del rango permitido. Revisa la política.',
    CREDIT_DISTANCE_INVALID:
      'La distancia debe ser un número entero de metros dentro del rango permitido.',
    CREDIT_REFUND_INTEGRITY_ERROR:
      'Mandaria no puede completar la devolución de créditos de este servicio. Contacta a Mandaria: no se resuelve reintentando.',
    OUT_OF_SERVICE_AREA: 'Fuera de cobertura.',
    CROSS_ZONE_NOT_SUPPORTED: 'Entrega entre zonas no disponible.',
    ROUTE_NOT_FOUND: 'No se encontró una ruta.',
    ROUTING_UNAVAILABLE: 'Servicio de rutas temporalmente no disponible.',
    DISTANCE_NOT_SUPPORTED: 'Distancia fuera de las tarifas disponibles.',
    RATE_CONFIGURATION_UNAVAILABLE: 'No existe una tarifa activa.',
    RATE_CONFIGURATION_INVALID:
      'La tarifa activa tiene una configuración inválida. Revisa sus bandas.',
    DELIVERY_REQUEST_NOT_QUOTABLE:
      'La solicitud ya no admite cotizaciones en su estado actual.',
    QUOTE_EXPIRED: 'La cotización expiró; debe solicitarse una nueva.',
    QUOTE_NOT_ACCEPTABLE:
      'La cotización o la solicitud ya no pueden aceptarse.',
    // V1.7 dispatch claiming. The backend decides every outcome.
    DISPATCH_ALREADY_CLAIMED: 'Este servicio ya fue tomado por otro proveedor.',
    DISPATCH_RETRY_PENDING:
      'Esperando reintento automático de Mandaria. La búsqueda sigue abierta; espera la actualización antes de tomar el servicio.',
    DISPATCH_EXPIRED: 'El tiempo para tomar este servicio terminó.',
    DISPATCH_CANCELLED:
      'La solicitud fue cancelada; el servicio ya no está disponible.',
    DISPATCH_RECLAIM_NOT_ALLOWED:
      'Tu proveedor liberó este servicio y no puede volver a tomarlo.',
    DISPATCH_NOT_CLAIMED_BY_PROVIDER:
      'Este servicio ya no está tomado por tu proveedor.',
    // V1.9-C: the 409 carries no id; the web finds the row and offers to reactivate it.
    SERVICE_COVERAGE_EXISTS:
      'Este proveedor ya tiene cobertura para esa zona y tipo de servicio. Actívala desde la lista en lugar de crearla de nuevo.',
    PROVIDER_NOT_ELIGIBLE:
      'Tu proveedor ya no está habilitado para esta zona o tipo de servicio.',
    // V1.8 driver and vehicle assignment. Every conflict is a 409 the backend already resolved.
    DRIVER_BUSY:
      'Ese repartidor acaba de recibir otro servicio. Actualiza la lista y elige a alguien más.',
    VEHICLE_BUSY:
      'Ese vehículo acaba de asignarse a otro servicio. Actualiza la lista y elige otro.',
    DRIVER_VEHICLE_MISMATCH:
      'Ese repartidor y ese vehículo no pueden combinarse: alguno está emparejado con otro en su ficha.',
    // Shared by V1.8 assignment and V1.9 independent enabling: the driver is not operational.
    DRIVER_NOT_ELIGIBLE:
      'Ese repartidor no cumple los requisitos: necesita una cuenta activa con rol de repartidor y estar activo.',
    VEHICLE_NOT_ELIGIBLE:
      'Ese vehículo ya no puede asignarse. Actualiza la lista de disponibles.',
    DISPATCH_ALREADY_ASSIGNED:
      'Este servicio ya tiene un repartidor asignado. Actualiza para ver quién quedó asignado.',
    DISPATCH_HAS_ACTIVE_ASSIGNMENT:
      'Cancela la asignación antes de liberar el servicio.',
    // V1.11: the service was already delivered and is closed; it cannot be claimed or taken.
    DISPATCH_DELIVERED: 'Este servicio ya fue entregado.',
    DELIVERY_CONFLICT:
      'El servicio cambió mientras confirmabas la entrega. Actualiza para ver su estado.',
    NO_ACTIVE_ASSIGNMENT:
      'Este servicio ya no tiene una asignación vigente. Actualiza para ver su estado.',
    ASSIGNMENT_UNCHANGED:
      'Elige un repartidor o un vehículo distinto del actual.',
    ASSIGNMENT_CONFLICT:
      'Otra persona cambió la asignación al mismo tiempo. Actualiza e inténtalo de nuevo.',
    PROVIDER_NOT_ACTIVE:
      'Tu proveedor no está activo y no puede asignar servicios.',
    // V1.9 independent drivers. Every conflict is a 409 the backend already resolved.
    INDEPENDENT_PROFILE_EXISTS:
      'Ese repartidor ya tiene una habilitación independiente registrada.',
    INDEPENDENT_NOT_APPROVED:
      'Tu habilitación para tomar servicios por tu cuenta no está vigente.',
    INDEPENDENT_DRIVER_HAS_ACTIVE_ASSIGNMENT:
      'El repartidor está ejecutando un servicio. Espera a que termine o libéralo antes de cambiar su habilitación.',
    DISPATCH_NOT_OPEN_TO_INDEPENDENT:
      'Este servicio no admite repartidores independientes.',
    DISPATCH_RETAKE_NOT_ALLOWED:
      'Ya liberaste este servicio y no puedes volver a tomarlo.',
    DISPATCH_NOT_CLAIMED_BY_DRIVER:
      'Este servicio ya no es tuyo. Actualiza para ver su estado.',
    VEHICLE_HAS_ACTIVE_ASSIGNMENT:
      'Ese vehículo está ejecutando un servicio. No puede desactivarse hasta que termine.',
    // The limit is configurable in the backend and counts inactive vehicles too.
    VEHICLE_LIMIT_REACHED:
      'Este repartidor ya tiene el máximo de vehículos propios permitido, incluidos los inactivos.',
    // A race lost inside the database: another executor changed the service first.
    TAKE_CONFLICT:
      'El servicio cambió mientras lo tomabas o liberabas. Actualiza para ver su estado.',
    // V1.6.1 invitations and account activation.
    USER_ALREADY_ACTIVE: 'Ya existe una cuenta activa con ese correo.',
    USER_INVITATION_PENDING:
      'Ya existe una invitación pendiente para ese correo. Reenvíala desde la lista de invitaciones.',
    USER_DISABLED:
      'La cuenta con ese correo está deshabilitada y no puede reactivarse mediante una invitación.',
    PROVIDER_DRIVER_LIMIT_REACHED:
      'Límite de repartidores alcanzado; las invitaciones pendientes también ocupan lugar. Solicita ampliar la capacidad del proveedor.',
    INVITATION_NOT_PENDING: 'La invitación ya fue aceptada o revocada.',
    INVITATION_RESEND_COOLDOWN:
      'La invitación se envió hace poco. Espera un momento antes de reenviarla.',
    MAIL_NOT_CONFIGURED:
      'El envío de invitaciones no está configurado en Mandaria. Contacta al equipo técnico.',
    INVITATION_TOKEN_INVALID: 'La invitación no es válida.',
    INVITATION_EXPIRED:
      'Esta invitación ha expirado. Solicita una nueva invitación a tu administrador.',
    INVITATION_REVOKED:
      'Esta invitación fue revocada. Solicita una nueva invitación a tu administrador.',
    INVITATION_ALREADY_ACCEPTED: 'Esta invitación ya fue utilizada.',
    ACCOUNT_NOT_ACTIVATABLE:
      'Esta cuenta no puede activarse con la invitación. Contacta a tu administrador.',
    // Partner applications (landing leads). One code covers several causes; never read message.
    PARTNER_APPLICATION_NOT_FOUND:
      'La solicitud de socio no existe. Revisa la referencia.',
    PARTNER_APPLICATION_INVALID_TRANSITION:
      'La solicitud cambió o ese cambio de estado no está permitido. Actualiza la solicitud; aprobar exige una nota y pasar de aprobada a rechazada exige una nota nueva.',
    PARTNER_APPLICATION_LINK_INVALID:
      'Mandaria no aceptó el vínculo. Comprueba que la solicitud siga aprobada, que el proveedor exista y sea de tipo flotilla (sólo en solicitudes de flotilla), que la invitación se haya enviado al mismo correo de la solicitud y que pertenezca a ese proveedor.',
  }
  // Never reflect arbitrary backend messages, SQL, request paths or values into the UI.
  const safe: Record<string, string> = {
    REAUTH_REQUIRED:
      'La restricción requiere un nuevo inicio de sesión. Refrescar el token no sustituye la verificación de identidad.',
    ACCOUNT_CLOSING:
      'Tu identidad sigue autenticada, pero esta operación está restringida por una baja. Consulta el seguimiento de privacidad.',
    'User must be active with global role DRIVER':
      'El usuario debe estar activo y tener rol de repartidor.',
    'User already has a driver profile':
      'Este usuario ya tiene un perfil de repartidor.',
    'Provider driver limit reached':
      'Límite de repartidores alcanzado. Solicita ampliar la capacidad del proveedor.',
    'Provider vehicle limit reached':
      'Límite de vehículos alcanzado. Solicita ampliar la capacidad del proveedor.',
    'Vehicle identifier already exists in this provider':
      'Ya existe un vehículo con ese identificador en el proveedor.',
    'Vehicle identifier already exists for this independent driver':
      'Este repartidor ya tiene un vehículo con ese identificador.',
    'Driver not found': 'El repartidor no está disponible en este proveedor.',
    'Vehicle not found': 'El vehículo no está disponible en este proveedor.',
    'Invalid driver status transition':
      'El estado actual del repartidor no permite ese cambio.',
    'Suspended providers cannot assign vehicles':
      'Activa el proveedor antes de asignar vehículos.',
    'Suspended drivers cannot receive vehicles':
      'Activa el repartidor antes de asignarle un vehículo.',
    'Only ACTIVE vehicles can be assigned':
      'El vehículo debe estar activo. No se pueden asignar vehículos inactivos, en mantenimiento o suspendidos.',
    'Driver already has an active vehicle assignment':
      'El repartidor ya tiene un vehículo. Desasígnalo antes de elegir otro.',
    'Vehicle is already assigned to another driver':
      'El vehículo está ocupado por otro repartidor. Elige uno libre.',
    'Driver or vehicle already assigned':
      'El repartidor o el vehículo ya tiene una asignación. Actualiza la información e inténtalo de nuevo.',
    'Driver has no active vehicle assignment':
      'El repartidor ya no tiene una asignación vigente.',
    'Delivery request not found':
      'La solicitud de entrega no existe o ya no está disponible.',
    'requestedFrom must be before or equal to requestedTo':
      'La fecha inicial debe ser anterior o igual a la fecha final.',
    'Invalid credentials': 'El correo o la contraseña son incorrectos.',
    'Invalid refresh token': 'Tu sesión expiró. Inicia sesión nuevamente.',
    'Integration code already exists':
      'Ya existe una integración con ese código.',
    'Provider code already exists': 'Ya existe un proveedor con ese código.',
    'Provider not found': 'El proveedor ya no está disponible.',
    'User not found': 'No existe un usuario con ese ID.',
    'User must be active with global role PROVIDER_ADMIN':
      'El usuario debe estar activo y tener el rol de administrador de proveedor.',
    'User is already a member of this provider':
      'Este usuario ya está asociado al proveedor.',
    'Provider membership not found': 'La asociación ya no está disponible.',
    'Invalid provider status transition':
      'El estado actual del proveedor no permite esa operación.',
    'Credential cannot be rotated':
      'La credencial está revocada o vencida y no puede rotarse.',
    'Integration is revoked': 'Esta integración está revocada.',
    'Revoked integrations cannot be reactivated':
      'Una integración revocada no puede reactivarse.',
    'Credential expiration must be in the future':
      'La fecha de expiración debe estar en el futuro.',
    'Provider access denied':
      'Tu cuenta no tiene una asociación vigente con este proveedor.',
    'Service zone not found': 'La zona de servicio ya no está disponible.',
    'Coverage not found':
      'Esa cobertura ya no existe para este proveedor. Actualiza la lista.',
    'Invitation not found': 'La invitación ya no está disponible.',
    'Dispatch not found':
      'El servicio no existe o no está disponible para tu proveedor.',
    'Rate plan not found': 'La tarifa ya no está disponible.',
    'Delivery quote not found': 'La cotización ya no está disponible.',
  }
  const record = body && typeof body === 'object' ? body : undefined
  const raw = record && 'message' in record ? record.message : undefined
  const code = record && 'code' in record ? record.code : undefined
  const requestId =
    record && 'requestId' in record ? record.requestId : undefined
  const list = record && 'errors' in record ? record.errors : undefined
  const details =
    Array.isArray(list) && list.every((item) => typeof item === 'string')
      ? (list as string[])
      : []
  return new ApiError(
    status,
    (typeof code === 'string' && codes[code]) ||
      (typeof raw === 'string' && safe[raw]) ||
      messages[status] ||
      'Mandaria no está disponible en este momento. Inténtalo más tarde.',
    typeof code === 'string' ? code : null,
    details,
    typeof requestId === 'string' ? requestId : null,
  )
}
export const errorMessage = (error: unknown) =>
  error instanceof ApiError
    ? error.message
    : 'No fue posible completar la operación. Inténtalo nuevamente.'

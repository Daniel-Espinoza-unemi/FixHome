// Categorías de servicios del hogar
export const CATEGORIAS_SERVICIO = [
  { value: 'plomeria', label: 'Plomería', icon: '🔧' },
  { value: 'electricidad', label: 'Electricidad', icon: '⚡' },
  { value: 'carpinteria', label: 'Carpintería', icon: '🪚' },
  { value: 'pintura', label: 'Pintura', icon: '🎨' },
  { value: 'albañileria', label: 'Albañilería', icon: '🧱' },
  { value: 'cerrajeria', label: 'Cerrajería', icon: '🔐' },
  { value: 'jardineria', label: 'Jardinería', icon: '🌱' },
  { value: 'limpieza', label: 'Limpieza', icon: '🧹' },
  { value: 'refrigeracion', label: 'Refrigeración', icon: '❄️' },
  { value: 'gas', label: 'Instalación de Gas', icon: '🔥' },
  { value: 'techos', label: 'Techos y Canaletas', icon: '🏠' },
  { value: 'otros', label: 'Otros', icon: '🛠️' },
] as const

// Estados de solicitud
export const ESTADOS_SOLICITUD = {
  PENDIENTE: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
  EN_PRESUPUESTO: { label: 'En Presupuesto', color: 'bg-blue-100 text-blue-800' },
  ACEPTADA: { label: 'Aceptada', color: 'bg-green-100 text-green-800' },
  EN_PROCESO: { label: 'En Proceso', color: 'bg-purple-100 text-purple-800' },
  COMPLETADA: { label: 'Completada', color: 'bg-gray-100 text-gray-800' },
  CANCELADA: { label: 'Cancelada', color: 'bg-red-100 text-red-800' },
} as const

// Estados de presupuesto
export const ESTADOS_PRESUPUESTO = {
  ENVIADO: { label: 'Enviado', color: 'bg-blue-100 text-blue-800' },
  ACEPTADO: { label: 'Aceptado', color: 'bg-green-100 text-green-800' },
  RECHAZADO: { label: 'Rechazado', color: 'bg-red-100 text-red-800' },
  EXPIRADO: { label: 'Expirado', color: 'bg-gray-100 text-gray-800' },
} as const

// Estados de pago
export const ESTADOS_PAGO = {
  PENDIENTE: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
  PROCESANDO: { label: 'Procesando', color: 'bg-blue-100 text-blue-800' },
  COMPLETADO: { label: 'Completado', color: 'bg-green-100 text-green-800' },
  FALLIDO: { label: 'Fallido', color: 'bg-red-100 text-red-800' },
  REEMBOLSADO: { label: 'Reembolsado', color: 'bg-purple-100 text-purple-800' },
} as const

// Roles de usuario
export const USER_ROLES = {
  CLIENTE: 'Cliente',
  TECNICO: 'Técnico',
  ADMIN: 'Administrador',
} as const

// Días de la semana
export const DIAS_SEMANA = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
] as const

// Configuración de la app
export const APP_CONFIG = {
  nombre: 'FixHome',
  descripcion: 'Marketplace de Servicios del Hogar',
  comisionPlataforma: 0.15, // 15%
  radioTrabajoPorDefecto: 10, // km
  validezPresupuestoDias: 7,
  maxImagenesPorSolicitud: 5,
  maxTamañoImagenMB: 5,
} as const

// Provincias de Ecuador
export const PROVINCIAS_ECUADOR = [
  'Azuay',
  'Bolívar',
  'Cañar',
  'Carchi',
  'Chimborazo',
  'Cotopaxi',
  'El Oro',
  'Esmeraldas',
  'Galápagos',
  'Guayas',
  'Imbabura',
  'Loja',
  'Los Ríos',
  'Manabí',
  'Morona Santiago',
  'Napo',
  'Orellana',
  'Pastaza',
  'Pichincha',
  'Santa Elena',
  'Santo Domingo de los Tsáchilas',
  'Sucumbíos',
  'Tungurahua',
  'Zamora Chinchipe',
] as const
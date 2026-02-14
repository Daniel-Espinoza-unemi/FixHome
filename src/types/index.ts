import { UserRole, SolicitudEstado, PresupuestoEstado, PagoEstado } from '@prisma/client'

// User Types
export interface User {
  id: string
  email: string
  nombre: string
  apellido: string
  telefono?: string | null
  avatar?: string | null
  role: UserRole
  direccion?: string | null
  latitud?: number | null
  longitud?: number | null
  ciudad?: string | null
  provincia?: string | null
  activo: boolean
  verificado: boolean
  createdAt: Date
  updatedAt: Date
}

export interface PerfilTecnico {
  id: string
  userId: string
  especialidades: string[]
  experienciaAnios?: number | null
  descripcion?: string | null
  documentoIdentidad?: string | null
  certificaciones: string[]
  disponible: boolean
  horarioInicio?: string | null
  horarioFin?: string | null
  diasDisponibles: string[]
  serviciosCompletados: number
  promedioCalificacion?: number | null
  radioTrabajo?: number | null
  createdAt: Date
  updatedAt: Date
}

// Solicitud Types
export interface Solicitud {
  id: string
  clienteId: string
  tecnicoId?: string | null
  categoria: string
  titulo: string
  descripcion: string
  imagenes: string[]
  direccion: string
  latitud: number
  longitud: number
  ciudad: string
  provincia: string
  fechaPreferida?: Date | null
  horaPreferida?: string | null
  urgente: boolean
  estado: SolicitudEstado
  vistas: number
  createdAt: Date
  updatedAt: Date
}

export interface SolicitudConRelaciones extends Solicitud {
  cliente: User
  tecnico?: PerfilTecnico | null
  presupuestos: Presupuesto[]
  _count?: {
    presupuestos: number
    mensajes: number
  }
}

// Presupuesto Types
export interface Presupuesto {
  id: string
  solicitudId: string
  tecnicoId: string
  monto: number
  descripcion: string
  tiempoEstimado: string
  materiales?: string | null
  garantia?: string | null
  estado: PresupuestoEstado
  precioPromedio?: number | null
  esInflado?: boolean | null
  porcentajeInflado?: number | null
  validoHasta: Date
  createdAt: Date
  updatedAt: Date
}

export interface PresupuestoConRelaciones extends Presupuesto {
  tecnico: User & { perfilTecnico?: PerfilTecnico }
  solicitud: Solicitud
}

// Calificación Types
export interface Calificacion {
  id: string
  solicitudId: string
  calificadorId: string
  calificadoId: string
  puntuacion: number
  comentario?: string | null
  puntualidad?: number | null
  calidad?: number | null
  comunicacion?: number | null
  precioJusto?: number | null
  createdAt: Date
  updatedAt: Date
}

export interface CalificacionConRelaciones extends Calificacion {
  calificador: User
  calificado: User
  solicitud: Solicitud
}

// Mensaje Types
export interface Mensaje {
  id: string
  solicitudId: string
  remitenteId: string
  contenido: string
  leido: boolean
  archivos: string[]
  createdAt: Date
}

export interface MensajeConRelaciones extends Mensaje {
  remitente: User
}

// Notificación Types
export interface Notificacion {
  id: string
  userId: string
  tipo: string
  titulo: string
  mensaje: string
  leida: boolean
  linkTipo?: string | null
  linkId?: string | null
  createdAt: Date
}

// Pago Types
export interface Pago {
  id: string
  solicitudId: string
  clienteId: string
  tecnicoId: string
  monto: number
  comision: number
  montoTecnico: number
  metodoPago: string
  transaccionId?: string | null
  estado: PagoEstado
  fechaPago?: Date | null
  createdAt: Date
  updatedAt: Date
}

// Form Types
export interface LoginFormData {
  email: string
  password: string
}

export interface RegisterFormData {
  email: string
  password: string
  confirmPassword: string
  nombre: string
  apellido: string
  telefono: string
  role: UserRole
}

export interface SolicitudFormData {
  categoria: string
  titulo: string
  descripcion: string
  direccion: string
  latitud: number
  longitud: number
  ciudad: string
  provincia: string
  fechaPreferida?: Date
  horaPreferida?: string
  urgente: boolean
  imagenes: File[]
}

export interface PresupuestoFormData {
  monto: number
  descripcion: string
  tiempoEstimado: string
  materiales?: string
  garantia?: string
  validoHasta: Date
}

// Dashboard Types
export interface DashboardStats {
  total: number
  pendientes: number
  enProceso: number
  completadas: number
}

// Chatbot Types
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ChatbotConversacion {
  id: string
  sessionId: string
  userId?: string | null
  mensajes: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
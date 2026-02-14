import { prisma } from '@/lib/prisma/client'
import { SolicitudEstado } from '@prisma/client'

export interface CreateSolicitudData {
  clienteId: string
  categoria: string
  titulo: string
  descripcion: string
  imagenes: string[]
  direccion: string
  latitud: number
  longitud: number
  ciudad: string
  provincia: string
  fechaPreferida?: Date
  horaPreferida?: string
  urgente: boolean
}

export interface UpdateSolicitudData {
  estado?: SolicitudEstado
  tecnicoId?: string
}

export class SolicitudService {
  // Crear nueva solicitud
  static async create(data: CreateSolicitudData) {
    try {
      const solicitud = await prisma.solicitud.create({
        data: {
          clienteId: data.clienteId,
          categoria: data.categoria,
          titulo: data.titulo,
          descripcion: data.descripcion,
          imagenes: data.imagenes,
          direccion: data.direccion,
          latitud: data.latitud,
          longitud: data.longitud,
          ciudad: data.ciudad,
          provincia: data.provincia,
          fechaPreferida: data.fechaPreferida,
          horaPreferida: data.horaPreferida,
          urgente: data.urgente,
          estado: 'PENDIENTE',
        },
        include: {
          cliente: {
            select: {
              id: true,
              nombre: true,
              apellido: true,
              email: true,
            },
          },
        },
      })

      return { success: true, solicitud }
    } catch (error: any) {
      console.error('Error al crear solicitud:', error)
      return { success: false, error: error.message || 'Error al crear solicitud' }
    }
  }

  // Obtener solicitudes de un cliente
  static async getByCliente(clienteId: string) {
    try {
      const solicitudes = await prisma.solicitud.findMany({
        where: { clienteId },
        include: {
          _count: {
            select: {
              presupuestos: true,
              mensajes: true,
            },
          },
          tecnico: {
            include: {
              user: {
                select: {
                  id: true,
                  nombre: true,
                  apellido: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })

      return { success: true, solicitudes }
    } catch (error: any) {
      console.error('Error al obtener solicitudes:', error)
      return { success: false, error: error.message }
    }
  }

  // Obtener solicitudes disponibles para técnicos
  static async getDisponibles(filters?: {
    categoria?: string
    provincia?: string
    ciudad?: string
  }) {
    try {
      const where: any = {
        estado: { in: ['PENDIENTE', 'EN_PRESUPUESTO'] },
      }

      if (filters?.categoria) {
        where.categoria = filters.categoria
      }
      if (filters?.provincia) {
        where.provincia = filters.provincia
      }
      if (filters?.ciudad) {
        where.ciudad = filters.ciudad
      }

      const solicitudes = await prisma.solicitud.findMany({
        where,
        include: {
          cliente: {
            select: {
              id: true,
              nombre: true,
              apellido: true,
            },
          },
          _count: {
            select: {
              presupuestos: true,
            },
          },
        },
        orderBy: [
          { urgente: 'desc' },
          { createdAt: 'desc' },
        ],
      })

      return { success: true, solicitudes }
    } catch (error: any) {
      console.error('Error al obtener solicitudes disponibles:', error)
      return { success: false, error: error.message }
    }
  }

  // Obtener solicitud por ID
  static async getById(id: string) {
    try {
      const solicitud = await prisma.solicitud.findUnique({
        where: { id },
        include: {
          cliente: {
            select: {
              id: true,
              nombre: true,
              apellido: true,
              email: true,
              telefono: true,
            },
          },
          tecnico: {
            include: {
              user: {
                select: {
                  id: true,
                  nombre: true,
                  apellido: true,
                  email: true,
                  telefono: true,
                },
              },
            },
          },
          presupuestos: {
            include: {
              tecnico: {
                select: {
                  id: true,
                  nombre: true,
                  apellido: true,
                  email: true,
                },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
          mensajes: {
            include: {
              remitente: {
                select: {
                  id: true,
                  nombre: true,
                  apellido: true,
                },
              },
            },
            orderBy: { createdAt: 'asc' },
          },
        },
      })

      if (!solicitud) {
        return { success: false, error: 'Solicitud no encontrada' }
      }

      return { success: true, solicitud }
    } catch (error: any) {
      console.error('Error al obtener solicitud:', error)
      return { success: false, error: error.message }
    }
  }

  // Actualizar solicitud
  static async update(id: string, data: UpdateSolicitudData) {
    try {
      const solicitud = await prisma.solicitud.update({
        where: { id },
        data,
      })

      return { success: true, solicitud }
    } catch (error: any) {
      console.error('Error al actualizar solicitud:', error)
      return { success: false, error: error.message }
    }
  }

  // Eliminar solicitud
  static async delete(id: string, clienteId: string) {
    try {
      // Verificar que la solicitud pertenezca al cliente
      const solicitud = await prisma.solicitud.findUnique({
        where: { id },
      })

      if (!solicitud) {
        return { success: false, error: 'Solicitud no encontrada' }
      }

      if (solicitud.clienteId !== clienteId) {
        return { success: false, error: 'No tienes permiso para eliminar esta solicitud' }
      }

      await prisma.solicitud.delete({
        where: { id },
      })

      return { success: true }
    } catch (error: any) {
      console.error('Error al eliminar solicitud:', error)
      return { success: false, error: error.message }
    }
  }

  // Incrementar vistas
  static async incrementViews(id: string) {
    try {
      await prisma.solicitud.update({
        where: { id },
        data: {
          vistas: { increment: 1 },
        },
      })
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }
}
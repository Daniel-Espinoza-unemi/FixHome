import { prisma } from '@/lib/prisma/client'
import { PresupuestoEstado } from '@prisma/client'

export interface CreatePresupuestoData {
  solicitudId: string
  tecnicoId: string
  monto: number
  descripcion: string
  tiempoEstimado: string
  materiales?: string
  garantia?: string
}

export class PresupuestoService {
  // Crear nuevo presupuesto
  static async create(data: CreatePresupuestoData) {
    try {
      // Verificar que la solicitud existe y está pendiente
      const solicitud = await prisma.solicitud.findUnique({
        where: { id: data.solicitudId },
      })

      if (!solicitud) {
        return { success: false, error: 'Solicitud no encontrada' }
      }

      if (solicitud.estado !== 'PENDIENTE' && solicitud.estado !== 'EN_PRESUPUESTO') {
        return { success: false, error: 'Esta solicitud ya no acepta presupuestos' }
      }

      // Verificar que el técnico no haya enviado ya un presupuesto
      const presupuestoExistente = await prisma.presupuesto.findFirst({
        where: {
          solicitudId: data.solicitudId,
          tecnicoId: data.tecnicoId,
        },
      })

      if (presupuestoExistente) {
        return { success: false, error: 'Ya has enviado un presupuesto para esta solicitud' }
      }

      // Calcular precio promedio de presupuestos existentes
      const presupuestosExistentes = await prisma.presupuesto.findMany({
        where: { solicitudId: data.solicitudId },
      })

      let precioPromedio = null
      let esInflado = false
      let porcentajeInflado = null

      if (presupuestosExistentes.length > 0) {
        const sumaPrecios = presupuestosExistentes.reduce((sum, p) => sum + p.monto, 0)
        precioPromedio = sumaPrecios / presupuestosExistentes.length

        // Detectar si el precio está inflado (más del 30% del promedio)
        const diferencia = ((data.monto - precioPromedio) / precioPromedio) * 100
        if (diferencia > 30) {
          esInflado = true
          porcentajeInflado = diferencia
        }
      }

      // Fecha de validez (7 días desde ahora)
      const validoHasta = new Date()
      validoHasta.setDate(validoHasta.getDate() + 7)

      // Crear presupuesto
      const presupuesto = await prisma.presupuesto.create({
        data: {
          solicitudId: data.solicitudId,
          tecnicoId: data.tecnicoId,
          monto: data.monto,
          descripcion: data.descripcion,
          tiempoEstimado: data.tiempoEstimado,
          materiales: data.materiales,
          garantia: data.garantia,
          estado: 'ENVIADO',
          precioPromedio,
          esInflado,
          porcentajeInflado,
          validoHasta,
        },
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
      })

      // Actualizar estado de la solicitud
      await prisma.solicitud.update({
        where: { id: data.solicitudId },
        data: { estado: 'EN_PRESUPUESTO' },
      })

      return { success: true, presupuesto }
    } catch (error: any) {
      console.error('Error al crear presupuesto:', error)
      return { success: false, error: error.message || 'Error al crear presupuesto' }
    }
  }

  // Obtener presupuestos de una solicitud
  static async getBySolicitud(solicitudId: string) {
    try {
      const presupuestos = await prisma.presupuesto.findMany({
        where: { solicitudId },
        include: {
          tecnico: {
            select: {
              id: true,
              nombre: true,
              apellido: true,
              email: true,
              telefono: true,
              perfilTecnico: {
                select: {
                  especialidades: true,
                  experienciaAnios: true,
                  serviciosCompletados: true,
                  promedioCalificacion: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })

      return { success: true, presupuestos }
    } catch (error: any) {
      console.error('Error al obtener presupuestos:', error)
      return { success: false, error: error.message }
    }
  }

  // Obtener presupuestos enviados por un técnico
  static async getByTecnico(tecnicoId: string) {
    try {
      const presupuestos = await prisma.presupuesto.findMany({
        where: { tecnicoId },
        include: {
          solicitud: {
            select: {
              id: true,
              titulo: true,
              categoria: true,
              ciudad: true,
              provincia: true,
              estado: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })

      return { success: true, presupuestos }
    } catch (error: any) {
      console.error('Error al obtener presupuestos del técnico:', error)
      return { success: false, error: error.message }
    }
  }

  // Aceptar presupuesto
  static async aceptar(presupuestoId: string, clienteId: string) {
    try {
      const presupuesto = await prisma.presupuesto.findUnique({
        where: { id: presupuestoId },
        include: {
          solicitud: true,
        },
      })

      if (!presupuesto) {
        return { success: false, error: 'Presupuesto no encontrado' }
      }

      // Verificar que el cliente sea el dueño de la solicitud
      if (presupuesto.solicitud.clienteId !== clienteId) {
        return { success: false, error: 'No tienes permiso para aceptar este presupuesto' }
      }

      // Obtener el perfil técnico del usuario que envió el presupuesto
      const perfilTecnico = await prisma.perfilTecnico.findUnique({
        where: { userId: presupuesto.tecnicoId },
      })

      if (!perfilTecnico) {
        return { success: false, error: 'Perfil técnico no encontrado' }
      }

      // Actualizar presupuesto a aceptado
      await prisma.presupuesto.update({
        where: { id: presupuestoId },
        data: { estado: 'ACEPTADO' },
      })

      // Rechazar otros presupuestos de la misma solicitud
      await prisma.presupuesto.updateMany({
        where: {
          solicitudId: presupuesto.solicitudId,
          id: { not: presupuestoId },
          estado: 'ENVIADO',
        },
        data: { estado: 'RECHAZADO' },
      })

      // Actualizar solicitud
      await prisma.solicitud.update({
        where: { id: presupuesto.solicitudId },
        data: {
          estado: 'ACEPTADA',
          tecnicoId: perfilTecnico.id,
        },
      })

      return { success: true }
    } catch (error: any) {
      console.error('Error al aceptar presupuesto:', error)
      return { success: false, error: error.message }
    }
  }

  // Rechazar presupuesto - CORREGIDO
  static async rechazar(presupuestoId: string, clienteId: string) {
    try {
      // Buscar presupuesto con la solicitud
      const presupuesto = await prisma.presupuesto.findUnique({
        where: { id: presupuestoId },
        include: {
          solicitud: true,
        },
      })

      if (!presupuesto) {
        return { success: false, error: 'Presupuesto no encontrado' }
      }

      // Verificar que el cliente sea el dueño de la solicitud
      if (presupuesto.solicitud.clienteId !== clienteId) {
        return { success: false, error: 'No tienes permiso para rechazar este presupuesto' }
      }

      // Actualizar solo el presupuesto específico
      await prisma.presupuesto.update({
        where: { id: presupuestoId },
        data: { estado: 'RECHAZADO' },
      })

      return { success: true }
    } catch (error: any) {
      console.error('Error al rechazar presupuesto:', error)
      return { success: false, error: error.message }
    }
  }
}
import { prisma } from '@/lib/prisma/client'

export interface CreateCalificacionData {
  solicitudId: string
  calificadorId: string
  calificadoId: string
  puntuacion: number
  comentario?: string
  puntualidad?: number
  calidad?: number
  comunicacion?: number
  precioJusto?: number
}

export class CalificacionService {
  // Crear nueva calificación
  static async create(data: CreateCalificacionData) {
    try {
      // Verificar que la solicitud existe y está completada
      const solicitud = await prisma.solicitud.findUnique({
        where: { id: data.solicitudId },
        include: {
          tecnico: {
            include: {
              user: true,
            },
          },
        },
      })

      if (!solicitud) {
        return { success: false, error: 'Solicitud no encontrada' }
      }

      if (solicitud.estado !== 'COMPLETADA') {
        return { success: false, error: 'Solo puedes calificar servicios completados' }
      }

      // Verificar que no exista ya una calificación
      const calificacionExistente = await prisma.calificacion.findUnique({
        where: { solicitudId: data.solicitudId },
      })

      if (calificacionExistente) {
        return { success: false, error: 'Ya has calificado este servicio' }
      }

      // Verificar que el calificador sea el cliente de la solicitud
      if (solicitud.clienteId !== data.calificadorId) {
        return { success: false, error: 'No tienes permiso para calificar este servicio' }
      }

      // Crear calificación
      const calificacion = await prisma.calificacion.create({
        data: {
          solicitudId: data.solicitudId,
          calificadorId: data.calificadorId,
          calificadoId: data.calificadoId,
          puntuacion: data.puntuacion,
          comentario: data.comentario,
          puntualidad: data.puntualidad,
          calidad: data.calidad,
          comunicacion: data.comunicacion,
          precioJusto: data.precioJusto,
        },
      })

      // Actualizar promedio de calificación del técnico
      await this.actualizarPromedioTecnico(data.calificadoId)

      return { success: true, calificacion }
    } catch (error: any) {
      console.error('Error al crear calificación:', error)
      return { success: false, error: error.message || 'Error al crear calificación' }
    }
  }

  // Actualizar promedio de calificación del técnico
  static async actualizarPromedioTecnico(tecnicoId: string) {
    try {
      // Obtener todas las calificaciones del técnico
      const calificaciones = await prisma.calificacion.findMany({
        where: { calificadoId: tecnicoId },
      })

      if (calificaciones.length === 0) {
        return
      }

      // Calcular promedio
      const suma = calificaciones.reduce((acc, cal) => acc + cal.puntuacion, 0)
      const promedio = suma / calificaciones.length

      // Actualizar perfil del técnico
      await prisma.perfilTecnico.update({
        where: { userId: tecnicoId },
        data: {
          promedioCalificacion: promedio,
          serviciosCompletados: calificaciones.length,
        },
      })

      return { success: true }
    } catch (error: any) {
      console.error('Error al actualizar promedio:', error)
      return { success: false, error: error.message }
    }
  }

  // Obtener calificaciones de un técnico
  static async getByTecnico(tecnicoId: string) {
    try {
      const calificaciones = await prisma.calificacion.findMany({
        where: { calificadoId: tecnicoId },
        include: {
          calificador: {
            select: {
              id: true,
              nombre: true,
              apellido: true,
            },
          },
          solicitud: {
            select: {
              id: true,
              titulo: true,
              categoria: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })

      return { success: true, calificaciones }
    } catch (error: any) {
      console.error('Error al obtener calificaciones:', error)
      return { success: false, error: error.message }
    }
  }

  // Obtener calificación de una solicitud
  static async getBySolicitud(solicitudId: string) {
    try {
      const calificacion = await prisma.calificacion.findUnique({
        where: { solicitudId },
        include: {
          calificador: {
            select: {
              id: true,
              nombre: true,
              apellido: true,
            },
          },
          calificado: {
            select: {
              id: true,
              nombre: true,
              apellido: true,
            },
          },
        },
      })

      return { success: true, calificacion }
    } catch (error: any) {
      console.error('Error al obtener calificación:', error)
      return { success: false, error: error.message }
    }
  }

  // Obtener estadísticas de calificaciones de un técnico
  static async getEstadisticasTecnico(tecnicoId: string) {
    try {
      const calificaciones = await prisma.calificacion.findMany({
        where: { calificadoId: tecnicoId },
      })

      if (calificaciones.length === 0) {
        return {
          success: true,
          estadisticas: {
            totalCalificaciones: 0,
            promedioGeneral: 0,
            promedioPuntualidad: 0,
            promedioCalidad: 0,
            promedioComunicacion: 0,
            promedioPrecioJusto: 0,
            distribucion: {
              5: 0,
              4: 0,
              3: 0,
              2: 0,
              1: 0,
            },
          },
        }
      }

      // Calcular promedios
      const totalCalificaciones = calificaciones.length
      const sumaGeneral = calificaciones.reduce((acc, cal) => acc + cal.puntuacion, 0)
      const promedioGeneral = sumaGeneral / totalCalificaciones

      // Promedios de categorías específicas
      const calificacionesConPuntualidad = calificaciones.filter(c => c.puntualidad !== null)
      const promedioPuntualidad = calificacionesConPuntualidad.length > 0
        ? calificacionesConPuntualidad.reduce((acc, cal) => acc + (cal.puntualidad || 0), 0) / calificacionesConPuntualidad.length
        : 0

      const calificacionesConCalidad = calificaciones.filter(c => c.calidad !== null)
      const promedioCalidad = calificacionesConCalidad.length > 0
        ? calificacionesConCalidad.reduce((acc, cal) => acc + (cal.calidad || 0), 0) / calificacionesConCalidad.length
        : 0

      const calificacionesConComunicacion = calificaciones.filter(c => c.comunicacion !== null)
      const promedioComunicacion = calificacionesConComunicacion.length > 0
        ? calificacionesConComunicacion.reduce((acc, cal) => acc + (cal.comunicacion || 0), 0) / calificacionesConComunicacion.length
        : 0

      const calificacionesConPrecio = calificaciones.filter(c => c.precioJusto !== null)
      const promedioPrecioJusto = calificacionesConPrecio.length > 0
        ? calificacionesConPrecio.reduce((acc, cal) => acc + (cal.precioJusto || 0), 0) / calificacionesConPrecio.length
        : 0

      // Distribución de calificaciones
      const distribucion = {
        5: calificaciones.filter(c => c.puntuacion === 5).length,
        4: calificaciones.filter(c => c.puntuacion === 4).length,
        3: calificaciones.filter(c => c.puntuacion === 3).length,
        2: calificaciones.filter(c => c.puntuacion === 2).length,
        1: calificaciones.filter(c => c.puntuacion === 1).length,
      }

      return {
        success: true,
        estadisticas: {
          totalCalificaciones,
          promedioGeneral,
          promedioPuntualidad,
          promedioCalidad,
          promedioComunicacion,
          promedioPrecioJusto,
          distribucion,
        },
      }
    } catch (error: any) {
      console.error('Error al obtener estadísticas:', error)
      return { success: false, error: error.message }
    }
  }
}
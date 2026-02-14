import { NextRequest, NextResponse } from 'next/server'
import { CalificacionService } from '@/services/calificacion.service'
import { verifyToken } from '@/lib/jwt'

// GET - Obtener calificaciones
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      )
    }

    const payload = await verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Token inválido' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const tecnicoId = searchParams.get('tecnicoId')
    const solicitudId = searchParams.get('solicitudId')
    const estadisticas = searchParams.get('estadisticas')

    let result

    if (tecnicoId && estadisticas === 'true') {
      // Estadísticas del técnico
      result = await CalificacionService.getEstadisticasTecnico(tecnicoId)
      return NextResponse.json(result)
    } else if (tecnicoId) {
      // Calificaciones del técnico
      result = await CalificacionService.getByTecnico(tecnicoId)
    } else if (solicitudId) {
      // Calificación de una solicitud
      result = await CalificacionService.getBySolicitud(solicitudId)
    } else {
      return NextResponse.json(
        { success: false, error: 'Parámetros inválidos' },
        { status: 400 }
      )
    }

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }

    return NextResponse.json(result)
  } catch (error: any) {
    console.error('Error en GET calificaciones:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// POST - Crear nueva calificación
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      )
    }

    const payload = await verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Token inválido' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      solicitudId,
      calificadoId,
      puntuacion,
      comentario,
      puntualidad,
      calidad,
      comunicacion,
      precioJusto,
    } = body

    // Validaciones
    if (!solicitudId || !calificadoId || !puntuacion) {
      return NextResponse.json(
        { success: false, error: 'Faltan campos requeridos' },
        { status: 400 }
      )
    }

    if (puntuacion < 1 || puntuacion > 5) {
      return NextResponse.json(
        { success: false, error: 'La puntuación debe estar entre 1 y 5' },
        { status: 400 }
      )
    }

    // Crear calificación
    const result = await CalificacionService.create({
      solicitudId,
      calificadorId: payload.userId,
      calificadoId,
      puntuacion,
      comentario,
      puntualidad,
      calidad,
      comunicacion,
      precioJusto,
    })

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      calificacion: result.calificacion,
    })
  } catch (error: any) {
    console.error('Error en POST calificación:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
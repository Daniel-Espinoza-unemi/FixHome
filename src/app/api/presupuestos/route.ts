import { NextRequest, NextResponse } from 'next/server'
import { PresupuestoService } from '@/services/presupuesto.service'
import { verifyToken } from '@/lib/jwt'

// GET - Obtener presupuestos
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
    const solicitudId = searchParams.get('solicitudId')
    const tecnicoId = searchParams.get('tecnicoId')

    let result

    if (solicitudId) {
      // Presupuestos de una solicitud
      result = await PresupuestoService.getBySolicitud(solicitudId)
    } else if (tecnicoId) {
      // Presupuestos enviados por un técnico
      result = await PresupuestoService.getByTecnico(tecnicoId)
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

    return NextResponse.json({
      success: true,
      presupuestos: result.presupuestos,
    })
  } catch (error: any) {
    console.error('Error en GET presupuestos:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo presupuesto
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

    // Solo técnicos pueden crear presupuestos
    if (payload.role !== 'TECNICO') {
      return NextResponse.json(
        { success: false, error: 'Solo los técnicos pueden enviar presupuestos' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { solicitudId, monto, descripcion, tiempoEstimado, materiales, garantia } = body

    // Validaciones
    if (!solicitudId || !monto || !descripcion || !tiempoEstimado) {
      return NextResponse.json(
        { success: false, error: 'Faltan campos requeridos' },
        { status: 400 }
      )
    }

    if (monto <= 0) {
      return NextResponse.json(
        { success: false, error: 'El monto debe ser mayor a 0' },
        { status: 400 }
      )
    }

    // Crear presupuesto
    const result = await PresupuestoService.create({
      solicitudId,
      tecnicoId: payload.userId,
      monto: parseFloat(monto),
      descripcion,
      tiempoEstimado,
      materiales,
      garantia,
    })

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      presupuesto: result.presupuesto,
    })
  } catch (error: any) {
    console.error('Error en POST presupuesto:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
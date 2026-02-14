import { NextRequest, NextResponse } from 'next/server'
import { SolicitudService } from '@/services/solicitud.service'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma/client'

// GET - Obtener solicitud por ID
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id: solicitudId } = await context.params

    const result = await SolicitudService.getById(solicitudId)

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      solicitud: result.solicitud,
    })
  } catch (error: any) {
    console.error('Error al obtener solicitud:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// PATCH - Actualizar estado de solicitud
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id: solicitudId } = await context.params
    const body = await request.json()
    const { estado } = body

    if (!estado) {
      return NextResponse.json(
        { success: false, error: 'Estado requerido' },
        { status: 400 }
      )
    }

    // Verificar que la solicitud existe
    const solicitud = await prisma.solicitud.findUnique({
      where: { id: solicitudId },
    })

    if (!solicitud) {
      return NextResponse.json(
        { success: false, error: 'Solicitud no encontrada' },
        { status: 404 }
      )
    }

    // Verificar que el usuario sea el cliente de la solicitud
    if (solicitud.clienteId !== payload.userId) {
      return NextResponse.json(
        { success: false, error: 'No tienes permiso para modificar esta solicitud' },
        { status: 403 }
      )
    }

    // Actualizar estado
    const solicitudActualizada = await prisma.solicitud.update({
      where: { id: solicitudId },
      data: { estado },
    })

    return NextResponse.json({
      success: true,
      solicitud: solicitudActualizada,
    })
  } catch (error: any) {
    console.error('Error al actualizar solicitud:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
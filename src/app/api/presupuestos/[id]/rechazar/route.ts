import { NextRequest, NextResponse } from 'next/server'
import { PresupuestoService } from '@/services/presupuesto.service'
import { verifyToken } from '@/lib/jwt'

export async function POST(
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

    // Solo clientes pueden rechazar presupuestos
    if (payload.role !== 'CLIENTE') {
      return NextResponse.json(
        { success: false, error: 'Solo los clientes pueden rechazar presupuestos' },
        { status: 403 }
      )
    }

    const { id: presupuestoId } = await context.params

    const result = await PresupuestoService.rechazar(presupuestoId, payload.userId)

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error al rechazar presupuesto:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
import { NextRequest, NextResponse } from 'next/server'
import { SolicitudService } from '@/services/solicitud.service'
import { verifyToken } from '@/lib/jwt'

// GET - Obtener solicitudes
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
    const tipo = searchParams.get('tipo') // 'mis-solicitudes' o 'disponibles'
    const categoria = searchParams.get('categoria')
    const provincia = searchParams.get('provincia')
    const ciudad = searchParams.get('ciudad')

    let result

    if (tipo === 'mis-solicitudes') {
      // Solicitudes del cliente
      result = await SolicitudService.getByCliente(payload.userId)
    } else if (tipo === 'disponibles') {
      // Solicitudes disponibles para técnicos
      result = await SolicitudService.getDisponibles({
        categoria: categoria || undefined,
        provincia: provincia || undefined,
        ciudad: ciudad || undefined,
      })
    } else {
      return NextResponse.json(
        { success: false, error: 'Tipo de consulta no válido' },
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
      solicitudes: result.solicitudes,
    })
  } catch (error: any) {
    console.error('Error en GET solicitudes:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// POST - Crear nueva solicitud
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
      categoria,
      titulo,
      descripcion,
      imagenes,
      direccion,
      latitud,
      longitud,
      ciudad,
      provincia,
      fechaPreferida,
      horaPreferida,
      urgente,
    } = body

    // Validaciones
    if (!categoria || !titulo || !descripcion || !direccion || !ciudad || !provincia) {
      return NextResponse.json(
        { success: false, error: 'Faltan campos requeridos' },
        { status: 400 }
      )
    }

    if (!latitud || !longitud) {
      return NextResponse.json(
        { success: false, error: 'Se requiere ubicación válida' },
        { status: 400 }
      )
    }

    // Crear solicitud
    const result = await SolicitudService.create({
      clienteId: payload.userId,
      categoria,
      titulo,
      descripcion,
      imagenes: imagenes || [],
      direccion,
      latitud: parseFloat(latitud),
      longitud: parseFloat(longitud),
      ciudad,
      provincia,
      fechaPreferida: fechaPreferida ? new Date(fechaPreferida) : undefined,
      horaPreferida,
      urgente: urgente || false,
    })

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      solicitud: result.solicitud,
    })
  } catch (error: any) {
    console.error('Error en POST solicitud:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
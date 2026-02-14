import { NextRequest, NextResponse } from 'next/server'
import { AuthService } from '@/services/auth.service'
import { createToken } from '@/lib/jwt'
import { UserRole } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, nombre, apellido, telefono, role } = body

    // Validar campos requeridos
    if (!email || !password || !nombre || !apellido || !role) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Todos los campos son requeridos' 
        },
        { status: 400 }
      )
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Email inválido' },
        { status: 400 }
      )
    }

    // Validar longitud de contraseña
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'La contraseña debe tener al menos 6 caracteres' },
        { status: 400 }
      )
    }

    // Validar rol
    if (!['CLIENTE', 'TECNICO', 'ADMIN'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Rol inválido' },
        { status: 400 }
      )
    }

    // Intentar registro
    const result = await AuthService.register({
      email,
      password,
      nombre,
      apellido,
      telefono,
      role: role as UserRole,
    })

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }

    // Crear token JWT
    const token = await createToken({
      userId: result.user!.id,
      email: result.user!.email,
      role: result.user!.role,
    })

    // Crear respuesta con cookie
    const response = NextResponse.json({
      success: true,
      user: result.user,
      token,
    })

    // Establecer cookie con el token
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 días
      path: '/',
    })

    return response
  } catch (error: any) {
    console.error('Error en registro:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
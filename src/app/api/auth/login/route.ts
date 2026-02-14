import { NextRequest, NextResponse } from 'next/server'
import { AuthService } from '@/services/auth.service'
import { createToken } from '@/lib/jwt'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Validar campos requeridos
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email y contraseña son requeridos' },
        { status: 400 }
      )
    }

    // Intentar login
    const result = await AuthService.login({ email, password })

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 401 }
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
    console.error('Error en login:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
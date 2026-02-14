import { NextResponse } from 'next/server'

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: 'Sesión cerrada correctamente',
  })

  // Eliminar la cookie del token
  response.cookies.delete('auth-token')

  return response
}
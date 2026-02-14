import { SignJWT, jwtVerify, JWTPayload as JoseJWTPayload } from 'jose'

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || 'tu-clave-secreta-super-segura-cambiar-en-produccion'
)

export interface JWTPayload {
  userId: string
  email: string
  role: string
}

// Crear token
export async function createToken(payload: JWTPayload): Promise<string> {
  return await new SignJWT(payload as any)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET_KEY)
}

// Verificar token
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const verified = await jwtVerify(token, SECRET_KEY)
    const payload = verified.payload as any
    
    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    }
  } catch (error) {
    return null
  }
}
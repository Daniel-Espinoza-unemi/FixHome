// Validación de variables de entorno
const requiredEnvVars = [
  'DATABASE_URL',
  'NEXT_PUBLIC_APP_URL',
] as const

const optionalEnvVars = [
  'OPENAI_API_KEY',
  'NEXT_PUBLIC_MAPBOX_TOKEN',
  'NEXT_PUBLIC_SOCKET_URL',
] as const

// Validar variables requeridas
export function validateEnv() {
  const missingVars: string[] = []

  requiredEnvVars.forEach((varName) => {
    if (!process.env[varName]) {
      missingVars.push(varName)
    }
  })

  if (missingVars.length > 0) {
    throw new Error(
      `Faltan las siguientes variables de entorno requeridas: ${missingVars.join(', ')}`
    )
  }
}

// Exportar configuración
export const env = {
  // Database
  databaseUrl: process.env.DATABASE_URL!,
  
  // OpenAI
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  
  // Mapbox
  mapboxToken: process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '',
  
  // Socket.io
  socketUrl: process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000',
  
  // App
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  
  // Node Environment
  nodeEnv: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
} as const
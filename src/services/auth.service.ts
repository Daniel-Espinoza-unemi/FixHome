import { prisma } from '@/lib/prisma/client'
import bcrypt from 'bcryptjs'
import { UserRole } from '@prisma/client'

export interface RegisterData {
  email: string
  password: string
  nombre: string
  apellido: string
  telefono?: string
  role: UserRole
}

export interface LoginData {
  email: string
  password: string
}

export class AuthService {
  // Registrar nuevo usuario
  static async register(data: RegisterData) {
    try {
      // Verificar si el email ya existe
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
      })

      if (existingUser) {
        throw new Error('El email ya está registrado')
      }

      // Hashear la contraseña
      const hashedPassword = await bcrypt.hash(data.password, 10)

      // Crear el usuario
      const user = await prisma.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          nombre: data.nombre,
          apellido: data.apellido,
          telefono: data.telefono,
          role: data.role,
        },
        select: {
          id: true,
          email: true,
          nombre: true,
          apellido: true,
          role: true,
          avatar: true,
        },
      })

      // Si es técnico, crear perfil de técnico vacío
      if (data.role === 'TECNICO') {
        await prisma.perfilTecnico.create({
          data: {
            userId: user.id,
            especialidades: [],
            certificaciones: [],
            diasDisponibles: [],
          },
        })
      }

      return {
        success: true,
        user,
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Error al registrar usuario',
      }
    }
  }

  // Iniciar sesión
  static async login(data: LoginData) {
    try {
      // Buscar usuario por email
      const user = await prisma.user.findUnique({
        where: { email: data.email },
        include: {
          perfilTecnico: true,
        },
      })

      if (!user) {
        throw new Error('Credenciales inválidas')
      }

      // Verificar contraseña
      const isValidPassword = await bcrypt.compare(data.password, user.password)

      if (!isValidPassword) {
        throw new Error('Credenciales inválidas')
      }

      // No devolver la contraseña
      const { password, ...userWithoutPassword } = user

      return {
        success: true,
        user: userWithoutPassword,
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Error al iniciar sesión',
      }
    }
  }

  // Obtener usuario por ID
  static async getUserById(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          perfilTecnico: true,
        },
      })

      if (!user) {
        return null
      }

      // Excluir password
      const { password, ...userWithoutPassword } = user

      return userWithoutPassword
    } catch (error) {
      return null
    }
  }
}
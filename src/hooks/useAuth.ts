'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Cookies from 'js-cookie'

interface User {
  id: string
  email: string
  nombre: string
  apellido: string
  role: string
  avatar?: string | null
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = Cookies.get('auth-token')
    
    if (token) {
      try {
        const userStr = localStorage.getItem('user')
        if (userStr) {
          setUser(JSON.parse(userStr))
        }
      } catch (error) {
        console.error('Error al verificar autenticación:', error)
        Cookies.remove('auth-token')
        localStorage.removeItem('user')
      }
    }
    
    setLoading(false)
  }

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Error al iniciar sesión')
      }

      // Guardar usuario en localStorage
      localStorage.setItem('user', JSON.stringify(data.user))
      setUser(data.user)

      // Usar setTimeout para asegurar que el estado se actualice antes de redirigir
      setTimeout(() => {
        // Redirigir según el rol
        if (data.user.role === 'CLIENTE') {
          window.location.href = '/cliente'
        } else if (data.user.role === 'TECNICO') {
          window.location.href = '/tecnico'
        } else if (data.user.role === 'ADMIN') {
          window.location.href = '/admin'
        }
      }, 100)

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  const register = async (formData: {
    email: string
    password: string
    nombre: string
    apellido: string
    telefono?: string
    role: string
  }) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Error al registrar')
      }

      // Guardar usuario en localStorage
      localStorage.setItem('user', JSON.stringify(data.user))
      setUser(data.user)

      // Usar setTimeout para asegurar que el estado se actualice antes de redirigir
      setTimeout(() => {
        // Redirigir según el rol
        if (data.user.role === 'CLIENTE') {
          window.location.href = '/cliente'
        } else if (data.user.role === 'TECNICO') {
          window.location.href = '/tecnico'
        } else if (data.user.role === 'ADMIN') {
          window.location.href = '/admin'
        }
      }, 100)

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
      })

      Cookies.remove('auth-token')
      localStorage.removeItem('user')
      setUser(null)
      window.location.href = '/'
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
    }
  }

  return {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  }
}
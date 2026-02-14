'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import Link from 'next/link'
import { toast } from 'sonner'

export function RegisterForm() {
  const { register } = useAuth()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nombre: '',
    apellido: '',
    telefono: '',
    role: 'CLIENTE',
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validaciones
    if (formData.password !== formData.confirmPassword) {
      toast.error('Las contraseñas no coinciden')
      return
    }

    if (formData.password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres')
      return
    }

    setLoading(true)

    const { confirmPassword, ...registerData } = formData
    const result = await register(registerData)

    if (result.success) {
      toast.success('¡Cuenta creada exitosamente!')
    } else {
      toast.error(result.error || 'Error al registrar')
    }

    setLoading(false)
  }

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Crear Cuenta</h2>
        <p className="text-gray-600 mt-2">Únete a FixHome</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="nombre">Nombre</Label>
            <Input
              id="nombre"
              type="text"
              placeholder="Juan"
              value={formData.nombre}
              onChange={(e) => handleChange('nombre', e.target.value)}
              maxLength={50}
              required
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">{formData.nombre.length}/50</p>
          </div>

          <div>
            <Label htmlFor="apellido">Apellido</Label>
            <Input
              id="apellido"
              type="text"
              placeholder="Pérez"
              value={formData.apellido}
              onChange={(e) => handleChange('apellido', e.target.value)}
              maxLength={50}
              required
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">{formData.apellido.length}/50</p>
          </div>
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="tu@email.com"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            maxLength={100}
            required
            disabled={loading}
          />
          <p className="text-xs text-gray-500 mt-1">{formData.email.length}/100</p>
        </div>

        <div>
          <Label htmlFor="telefono">Teléfono</Label>
          <Input
            id="telefono"
            type="tel"
            placeholder="0999999999"
            value={formData.telefono}
            onChange={(e) => handleChange('telefono', e.target.value)}
            maxLength={10}
            disabled={loading}
          />
          <p className="text-xs text-gray-500 mt-1">{formData.telefono.length}/10</p>
        </div>

        <div>
          <Label htmlFor="role">Tipo de cuenta</Label>
          <Select
            value={formData.role}
            onValueChange={(value) => handleChange('role', value)}
            disabled={loading}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecciona un tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CLIENTE">Cliente - Busco servicios</SelectItem>
              <SelectItem value="TECNICO">Técnico - Ofrezco servicios</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => handleChange('password', e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div>
          <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={(e) => handleChange('confirmPassword', e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          ¿Ya tienes una cuenta?{' '}
          <Link href="/login" className="text-blue-600 hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  )
}
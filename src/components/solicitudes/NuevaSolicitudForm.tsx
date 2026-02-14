'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { CATEGORIAS_SERVICIO, PROVINCIAS_ECUADOR } from '@/config/constants'
import { ImageUpload } from '@/components/upload/ImageUpload'

export function NuevaSolicitudForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    categoria: '',
    titulo: '',
    descripcion: '',
    imagenes: [] as string[],
    direccion: '',
    ciudad: '',
    provincia: '',
    latitud: -2.1894,
    longitud: -79.8890,
    fechaPreferida: '',
    horaPreferida: '',
    urgente: false,
  })

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/solicitudes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          fechaPreferida: formData.fechaPreferida ? new Date(formData.fechaPreferida) : undefined,
        }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Error al crear solicitud')
      }

      toast.success('¡Solicitud creada exitosamente!')
      router.push('/cliente/solicitudes')
    } catch (error: any) {
      toast.error(error.message || 'Error al crear solicitud')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Categoría */}
      <div>
        <Label htmlFor="categoria">Categoría del Servicio *</Label>
        <Select
          value={formData.categoria}
          onValueChange={(value) => handleChange('categoria', value)}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecciona una categoría" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIAS_SERVICIO.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.icon} {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Título */}
      <div>
        <Label htmlFor="titulo">Título *</Label>
        <Input
          id="titulo"
          type="text"
          placeholder="Ej: Reparación de tubería con fuga"
          value={formData.titulo}
          onChange={(e) => handleChange('titulo', e.target.value)}
          maxLength={100}
          required
          disabled={loading}
        />
        <p className="text-xs text-gray-500 mt-1">{formData.titulo.length}/100</p>
      </div>

      {/* Descripción */}
      <div>
        <Label htmlFor="descripcion">Descripción Detallada *</Label>
        <Textarea
          id="descripcion"
          placeholder="Describe el problema o servicio que necesitas..."
          value={formData.descripcion}
          onChange={(e) => handleChange('descripcion', e.target.value)}
          rows={4}
          maxLength={500}
          required
          disabled={loading}
        />
        <p className="text-xs text-gray-500 mt-1">{formData.descripcion.length}/500</p>
      </div>

      {/* Imágenes */}
      <div>
        <Label>Imágenes (Opcional)</Label>
        <p className="text-sm text-gray-600 mb-3">
          Sube fotos del problema o área de trabajo
        </p>
        <ImageUpload
          value={formData.imagenes}
          onChange={(urls) => handleChange('imagenes', urls)}
          maxImages={5}
          folder="solicitudes"
        />
      </div>

      {/* Ubicación */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="direccion">Dirección *</Label>
          <Input
            id="direccion"
            type="text"
            placeholder="Calle y número"
            value={formData.direccion}
            onChange={(e) => handleChange('direccion', e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div>
          <Label htmlFor="ciudad">Ciudad *</Label>
          <Input
            id="ciudad"
            type="text"
            placeholder="Ej: Guayaquil"
            value={formData.ciudad}
            onChange={(e) => handleChange('ciudad', e.target.value)}
            required
            disabled={loading}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="provincia">Provincia *</Label>
        <Select
          value={formData.provincia}
          onValueChange={(value) => handleChange('provincia', value)}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecciona una provincia" />
          </SelectTrigger>
          <SelectContent>
            {PROVINCIAS_ECUADOR.map((prov) => (
              <SelectItem key={prov} value={prov}>
                {prov}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Fecha y Hora Preferida */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="fechaPreferida">Fecha Preferida (Opcional)</Label>
          <Input
            id="fechaPreferida"
            type="date"
            value={formData.fechaPreferida}
            onChange={(e) => handleChange('fechaPreferida', e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            disabled={loading}
          />
        </div>

        <div>
          <Label htmlFor="horaPreferida">Hora Preferida (Opcional)</Label>
          <Input
            id="horaPreferida"
            type="time"
            value={formData.horaPreferida}
            onChange={(e) => handleChange('horaPreferida', e.target.value)}
            disabled={loading}
          />
        </div>
      </div>

      {/* Urgente */}
      <div className="flex items-center gap-2">
        <input
          id="urgente"
          type="checkbox"
          checked={formData.urgente}
          onChange={(e) => handleChange('urgente', e.target.checked)}
          disabled={loading}
          className="w-4 h-4"
        />
        <Label htmlFor="urgente" className="cursor-pointer">
          🚨 Marcar como urgente
        </Label>
      </div>

      {/* Botones */}
      <div className="flex gap-4 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={loading}
          className="flex-1"
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? 'Creando...' : 'Crear Solicitud'}
        </Button>
      </div>
    </form>
  )
}
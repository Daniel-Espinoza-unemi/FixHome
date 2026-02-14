'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'

interface CalificarTecnicoFormProps {
  solicitudId: string
  tecnicoId: string
  tecnicoNombre: string
  onSuccess?: () => void
}

export function CalificarTecnicoForm({ 
  solicitudId, 
  tecnicoId, 
  tecnicoNombre,
  onSuccess 
}: CalificarTecnicoFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    puntuacion: 0,
    comentario: '',
    puntualidad: 0,
    calidad: 0,
    comunicacion: 0,
    precioJusto: 0,
  })

  const handleStarClick = (field: string, value: number) => {
    setFormData({ ...formData, [field]: value })
  }

  const renderStars = (field: string, currentValue: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => handleStarClick(field, star)}
            className={`text-3xl transition-all ${
              star <= currentValue 
                ? 'text-yellow-400 hover:text-yellow-500' 
                : 'text-gray-300 hover:text-gray-400'
            }`}
          >
            ★
          </button>
        ))}
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.puntuacion === 0) {
      toast.error('Por favor selecciona una calificación general')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/calificaciones', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          solicitudId,
          calificadoId: tecnicoId,
          puntuacion: formData.puntuacion,
          comentario: formData.comentario || undefined,
          puntualidad: formData.puntualidad || undefined,
          calidad: formData.calidad || undefined,
          comunicacion: formData.comunicacion || undefined,
          precioJusto: formData.precioJusto || undefined,
        }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Error al enviar calificación')
      }

      toast.success('¡Calificación enviada exitosamente!')
      
      if (onSuccess) {
        onSuccess()
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al enviar calificación')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-2">
          ¿Cómo fue tu experiencia con {tecnicoNombre}?
        </h3>
        <p className="text-gray-600">Tu opinión ayuda a otros usuarios</p>
      </div>

      {/* Calificación General */}
      <div className="text-center">
        <Label className="text-lg mb-3 block">Calificación General *</Label>
        {renderStars('puntuacion', formData.puntuacion)}
        <p className="text-sm text-gray-500 mt-2">
          {formData.puntuacion === 0 && 'Selecciona las estrellas'}
          {formData.puntuacion === 1 && 'Muy malo'}
          {formData.puntuacion === 2 && 'Malo'}
          {formData.puntuacion === 3 && 'Regular'}
          {formData.puntuacion === 4 && 'Bueno'}
          {formData.puntuacion === 5 && 'Excelente'}
        </p>
      </div>

      {/* Categorías específicas */}
      <div className="border-t pt-6">
        <h4 className="font-semibold mb-4">Calificaciones Específicas (Opcional)</h4>
        
        <div className="space-y-4">
          {/* Puntualidad */}
          <div className="flex items-center justify-between">
            <Label>⏰ Puntualidad</Label>
            {renderStars('puntualidad', formData.puntualidad)}
          </div>

          {/* Calidad */}
          <div className="flex items-center justify-between">
            <Label>✨ Calidad del trabajo</Label>
            {renderStars('calidad', formData.calidad)}
          </div>

          {/* Comunicación */}
          <div className="flex items-center justify-between">
            <Label>💬 Comunicación</Label>
            {renderStars('comunicacion', formData.comunicacion)}
          </div>

          {/* Precio Justo */}
          <div className="flex items-center justify-between">
            <Label>💰 Precio justo</Label>
            {renderStars('precioJusto', formData.precioJusto)}
          </div>
        </div>
      </div>

      {/* Comentario */}
      <div>
        <Label htmlFor="comentario">Comentario (Opcional)</Label>
        <Textarea
          id="comentario"
          placeholder="Cuéntanos más sobre tu experiencia..."
          value={formData.comentario}
          onChange={(e) => setFormData({ ...formData, comentario: e.target.value })}
          rows={4}
          maxLength={500}
          disabled={loading}
        />
        <p className="text-xs text-gray-500 mt-1">{formData.comentario.length}/500</p>
      </div>

      {/* Botón */}
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Enviando...' : 'Enviar Calificación'}
      </Button>
    </form>
  )
}
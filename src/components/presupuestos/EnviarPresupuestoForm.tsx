'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { formatCurrency } from '@/lib/utils'

interface EnviarPresupuestoFormProps {
  solicitudId: string
  onSuccess?: () => void
}

export function EnviarPresupuestoForm({ solicitudId, onSuccess }: EnviarPresupuestoFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    monto: '',
    descripcion: '',
    tiempoEstimado: '',
    materiales: '',
    garantia: '',
  })

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/presupuestos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          solicitudId,
          ...formData,
          monto: parseFloat(formData.monto),
        }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Error al enviar presupuesto')
      }

      toast.success('¡Presupuesto enviado exitosamente!')
      
      if (onSuccess) {
        onSuccess()
      } else {
        router.push('/tecnico/solicitudes')
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al enviar presupuesto')
    } finally {
      setLoading(false)
    }
  }

  const montoNumerico = parseFloat(formData.monto) || 0

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Monto */}
      <div>
        <Label htmlFor="monto">Monto del Presupuesto (USD) *</Label>
        <Input
          id="monto"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="100.00"
          value={formData.monto}
          onChange={(e) => handleChange('monto', e.target.value)}
          required
          disabled={loading}
        />
        {montoNumerico > 0 && (
          <p className="text-sm text-gray-600 mt-1">
            {formatCurrency(montoNumerico)}
          </p>
        )}
      </div>

      {/* Descripción */}
      <div>
        <Label htmlFor="descripcion">Descripción del Trabajo *</Label>
        <Textarea
          id="descripcion"
          placeholder="Describe detalladamente qué incluye tu servicio..."
          value={formData.descripcion}
          onChange={(e) => handleChange('descripcion', e.target.value)}
          rows={4}
          maxLength={500}
          required
          disabled={loading}
        />
        <p className="text-xs text-gray-500 mt-1">{formData.descripcion.length}/500</p>
      </div>

      {/* Tiempo Estimado */}
      <div>
        <Label htmlFor="tiempoEstimado">Tiempo Estimado *</Label>
        <Input
          id="tiempoEstimado"
          type="text"
          placeholder="Ej: 2-3 horas, 1 día, 2 semanas"
          value={formData.tiempoEstimado}
          onChange={(e) => handleChange('tiempoEstimado', e.target.value)}
          maxLength={50}
          required
          disabled={loading}
        />
      </div>

      {/* Materiales */}
      <div>
        <Label htmlFor="materiales">Materiales Incluidos (Opcional)</Label>
        <Textarea
          id="materiales"
          placeholder="Lista los materiales que incluyes en el presupuesto..."
          value={formData.materiales}
          onChange={(e) => handleChange('materiales', e.target.value)}
          rows={3}
          maxLength={300}
          disabled={loading}
        />
        <p className="text-xs text-gray-500 mt-1">{formData.materiales.length}/300</p>
      </div>

      {/* Garantía */}
      <div>
        <Label htmlFor="garantia">Garantía (Opcional)</Label>
        <Input
          id="garantia"
          type="text"
          placeholder="Ej: 6 meses de garantía en mano de obra"
          value={formData.garantia}
          onChange={(e) => handleChange('garantia', e.target.value)}
          maxLength={100}
          disabled={loading}
        />
      </div>

      {/* Información adicional */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-semibold text-sm mb-2">ℹ️ Información importante:</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Tu presupuesto será válido por 7 días</li>
          <li>• El cliente podrá comparar tu presupuesto con otros</li>
          <li>• Sé competitivo pero justo con tus precios</li>
        </ul>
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
          {loading ? 'Enviando...' : 'Enviar Presupuesto'}
        </Button>
      </div>
    </form>
  )
}
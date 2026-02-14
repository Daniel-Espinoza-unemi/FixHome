'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { EnviarPresupuestoForm } from './EnviarPresupuestoForm'

interface EnviarPresupuestoDialogProps {
  solicitud: any
  onSuccess?: () => void
}

export function EnviarPresupuestoDialog({ solicitud, onSuccess }: EnviarPresupuestoDialogProps) {
  const [open, setOpen] = useState(false)

  const handleSuccess = () => {
    setOpen(false)
    if (onSuccess) {
      onSuccess()
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          Enviar Presupuesto
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Enviar Presupuesto</DialogTitle>
          <div className="text-sm text-gray-600 mt-2">
            <p className="font-semibold">{solicitud.titulo}</p>
            <p>{solicitud.descripcion}</p>
            <p className="mt-2">📍 {solicitud.ciudad}, {solicitud.provincia}</p>
          </div>
        </DialogHeader>
        <EnviarPresupuestoForm 
          solicitudId={solicitud.id} 
          onSuccess={handleSuccess}
        />
      </DialogContent>
    </Dialog>
  )
}
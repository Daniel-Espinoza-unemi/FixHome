'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { CalificarTecnicoForm } from './CalificarTecnicoForm'

interface CalificarTecnicoDialogProps {
  solicitudId: string
  tecnicoId: string
  tecnicoNombre: string
  onSuccess?: () => void
  buttonVariant?: 'default' | 'outline'
}

export function CalificarTecnicoDialog({ 
  solicitudId, 
  tecnicoId, 
  tecnicoNombre,
  onSuccess,
  buttonVariant = 'default'
}: CalificarTecnicoDialogProps) {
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
        <Button variant={buttonVariant} size="sm">
          ⭐ Calificar Servicio
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Calificar Servicio</DialogTitle>
        </DialogHeader>
        <CalificarTecnicoForm 
          solicitudId={solicitudId}
          tecnicoId={tecnicoId}
          tecnicoNombre={tecnicoNombre}
          onSuccess={handleSuccess}
        />
      </DialogContent>
    </Dialog>
  )
}
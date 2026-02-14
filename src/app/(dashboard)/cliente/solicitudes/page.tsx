'use client'

import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ESTADOS_SOLICITUD } from '@/config/constants'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import { toast } from 'sonner'
import { CalificarTecnicoDialog } from '@/components/calificaciones/CalificarTecnicoDialog'

export default function MisSolicitudesPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [solicitudes, setSolicitudes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const userData = JSON.parse(userStr)
      setUser(userData)
      
      if (userData.role !== 'CLIENTE') {
        router.push('/tecnico')
        return
      }
      
      fetchSolicitudes()
    } else {
      router.push('/login')
    }
  }, [router])

  const fetchSolicitudes = async () => {
    try {
      const response = await fetch('/api/solicitudes?tipo=mis-solicitudes')
      const data = await response.json()
      
      if (data.success) {
        setSolicitudes(data.solicitudes)
      }
    } catch (error) {
      console.error('Error al cargar solicitudes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleMarcarComoCompletada = async (solicitudId: string) => {
    if (!confirm('¿Marcar este servicio como completado?')) {
      return
    }

    try {
      const response = await fetch(`/api/solicitudes/${solicitudId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ estado: 'COMPLETADA' }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('Servicio marcado como completado')
        fetchSolicitudes()
      } else {
        throw new Error(data.error)
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al actualizar')
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    localStorage.removeItem('user')
    router.push('/')
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Cargando...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏠</span>
            <h1 className="text-2xl font-bold text-blue-600">FixHome</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/cliente">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <span className="text-sm text-gray-600">
              {user.nombre} {user.apellido}
            </span>
            <Button onClick={handleLogout} variant="outline">
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">Mis Solicitudes</h2>
            <p className="text-gray-600">Gestiona todas tus solicitudes de servicio</p>
          </div>
          <Link href="/cliente/solicitudes/nueva">
            <Button>+ Nueva Solicitud</Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p>Cargando solicitudes...</p>
          </div>
        ) : solicitudes.length === 0 ? (
          <div className="bg-white p-12 rounded-lg shadow text-center">
            <p className="text-gray-600 mb-4">No tienes solicitudes aún</p>
            <Link href="/cliente/solicitudes/nueva">
              <Button>Crear Primera Solicitud</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {solicitudes.map((solicitud) => {
              // Obtener el userId del técnico si existe
              const tecnicoUserId = solicitud.tecnico?.user?.id
              const tecnicoNombre = solicitud.tecnico?.user 
                ? `${solicitud.tecnico.user.nombre} ${solicitud.tecnico.user.apellido}`
                : 'Técnico'

              return (
                <div key={solicitud.id} className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-semibold">{solicitud.titulo}</h3>
                        {solicitud.urgente && (
                          <span className="text-red-600 text-sm">🚨 Urgente</span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{solicitud.descripcion}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>📍 {solicitud.ciudad}, {solicitud.provincia}</span>
                        <span>📅 {formatDate(solicitud.createdAt)}</span>
                      </div>
                      {tecnicoUserId && (
                        <div className="mt-2 text-sm text-gray-600">
                          👷 Técnico asignado: {tecnicoNombre}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-3 py-1 rounded-full text-sm ${ESTADOS_SOLICITUD[solicitud.estado as keyof typeof ESTADOS_SOLICITUD].color}`}>
                        {ESTADOS_SOLICITUD[solicitud.estado as keyof typeof ESTADOS_SOLICITUD].label}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex gap-4 text-sm">
                      <span className="text-gray-600">
                        💰 {solicitud._count.presupuestos} presupuesto(s)
                      </span>
                      <span className="text-gray-600">
                        💬 {solicitud._count.mensajes} mensaje(s)
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/cliente/solicitudes/${solicitud.id}`}>
                        <Button variant="outline" size="sm">
                          Ver Detalles →
                        </Button>
                      </Link>
                      
                      {/* Botón para marcar como completada */}
                      {solicitud.estado === 'ACEPTADA' && (
                        <Button 
                          onClick={() => handleMarcarComoCompletada(solicitud.id)}
                          size="sm"
                          variant="outline"
                        >
                          ✅ Marcar Completada
                        </Button>
                      )}

                      {/* Botón para calificar - SOLO si hay técnico asignado */}
                      {solicitud.estado === 'COMPLETADA' && tecnicoUserId && (
                        <CalificarTecnicoDialog
                          solicitudId={solicitud.id}
                          tecnicoId={tecnicoUserId}
                          tecnicoNombre={tecnicoNombre}
                          onSuccess={fetchSolicitudes}
                          buttonVariant="default"
                        />
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

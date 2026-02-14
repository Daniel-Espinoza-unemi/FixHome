'use client'

import { Button } from '@/components/ui/button'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { formatDate } from '@/lib/utils'
import { ESTADOS_SOLICITUD } from '@/config/constants'
import Link from 'next/link'
import { ImageGallery } from '@/components/upload/ImageGallery'
import { EnviarPresupuestoDialog } from '@/components/presupuestos/EnviarPresupuestoDialog'

export default function DetalleSolicitudTecnicoPage() {
  const router = useRouter()
  const params = useParams()
  const solicitudId = params.id as string
  
  const [user, setUser] = useState<any>(null)
  const [solicitud, setSolicitud] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const userData = JSON.parse(userStr)
      setUser(userData)
      
      if (userData.role !== 'TECNICO') {
        router.push('/cliente')
        return
      }
      
      fetchSolicitud()
    } else {
      router.push('/login')
    }
  }, [router, solicitudId])

  const fetchSolicitud = async () => {
    try {
      const response = await fetch(`/api/solicitudes/${solicitudId}`)
      const data = await response.json()
      
      if (data.success) {
        setSolicitud(data.solicitud)
      }
    } catch (error) {
      console.error('Error al cargar solicitud:', error)
    } finally {
      setLoading(false)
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
            <Link href="/tecnico">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link href="/tecnico/solicitudes">
              <Button variant="ghost">Buscar Solicitudes</Button>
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
        {loading ? (
          <div className="text-center py-12">
            <p>Cargando...</p>
          </div>
        ) : !solicitud ? (
          <div className="bg-white p-12 rounded-lg shadow text-center">
            <p className="text-gray-600">Solicitud no encontrada</p>
            <Link href="/tecnico/solicitudes">
              <Button className="mt-4">Volver a Solicitudes</Button>
            </Link>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            {/* Información de la solicitud */}
            <div className="bg-white p-8 rounded-lg shadow mb-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <h2 className="text-3xl font-bold mb-2">{solicitud.titulo}</h2>
                  <div className="flex items-center gap-3 mb-4">
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      ESTADOS_SOLICITUD[solicitud.estado as keyof typeof ESTADOS_SOLICITUD].color
                    }`}>
                      {ESTADOS_SOLICITUD[solicitud.estado as keyof typeof ESTADOS_SOLICITUD].label}
                    </span>
                    {solicitud.urgente && (
                      <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold">
                        🚨 URGENTE
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block px-4 py-2 bg-blue-100 text-blue-800 rounded-lg font-semibold">
                    {solicitud.categoria}
                  </span>
                </div>
              </div>

              {/* Descripción */}
              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-2">📋 Descripción del trabajo</h3>
                <p className="text-gray-700">{solicitud.descripcion}</p>
              </div>

              {/* Ubicación */}
              <div className="mb-6 pb-6 border-b">
                <h3 className="font-semibold text-lg mb-3">📍 Ubicación</h3>
                <div className="space-y-2 text-gray-700">
                  <p><span className="font-medium">Dirección:</span> {solicitud.direccion}</p>
                  <p><span className="font-medium">Ciudad:</span> {solicitud.ciudad}</p>
                  <p><span className="font-medium">Provincia:</span> {solicitud.provincia}</p>
                </div>
              </div>

              {/* Detalles adicionales */}
              <div className="grid md:grid-cols-2 gap-4 mb-6 pb-6 border-b">
                <div>
                  <h3 className="font-semibold text-sm text-gray-600 mb-1">📅 Fecha de publicación</h3>
                  <p className="text-gray-700">{formatDate(solicitud.createdAt)}</p>
                </div>
                {solicitud.fechaPreferida && (
                  <div>
                    <h3 className="font-semibold text-sm text-gray-600 mb-1">🗓️ Fecha preferida</h3>
                    <p className="text-gray-700">
                      {formatDate(solicitud.fechaPreferida)}
                      {solicitud.horaPreferida && ` a las ${solicitud.horaPreferida}`}
                    </p>
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-sm text-gray-600 mb-1">👁️ Vistas</h3>
                  <p className="text-gray-700">{solicitud.vistas} visualizaciones</p>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-gray-600 mb-1">💰 Presupuestos enviados</h3>
                  <p className="text-gray-700">{solicitud._count?.presupuestos || 0} presupuesto(s)</p>
                </div>
              </div>

              {/* Galería de imágenes */}
              {solicitud.imagenes && solicitud.imagenes.length > 0 && (
                <div className="mb-6 pb-6 border-b">
                  <ImageGallery images={solicitud.imagenes} title="📸 Fotos del problema" />
                </div>
              )}

              {/* Información del cliente */}
              {solicitud.cliente && (
                <div className="mb-6">
                  <h3 className="font-semibold text-lg mb-3">👤 Información del cliente</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700">
                      <span className="font-medium">Nombre:</span> {solicitud.cliente.nombre} {solicitud.cliente.apellido}
                    </p>
                    {solicitud.cliente.telefono && (
                      <p className="text-gray-700 mt-1">
                        <span className="font-medium">Teléfono:</span> {solicitud.cliente.telefono}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Botones de acción */}
              <div className="flex gap-4">
                <Link href="/tecnico/solicitudes" className="flex-1">
                  <Button variant="outline" className="w-full">
                    ← Volver a Solicitudes
                  </Button>
                </Link>
                {(solicitud.estado === 'PENDIENTE' || solicitud.estado === 'EN_PRESUPUESTO') && (
                  <div className="flex-1">
                    <EnviarPresupuestoDialog
                      solicitud={solicitud}
                      onSuccess={() => {
                        fetchSolicitud()
                        router.push('/tecnico/solicitudes')
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
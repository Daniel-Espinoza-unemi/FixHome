'use client'

import { Button } from '@/components/ui/button'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { formatDate, formatCurrency } from '@/lib/utils'
import { ESTADOS_SOLICITUD, ESTADOS_PRESUPUESTO } from '@/config/constants'
import Link from 'next/link'
import { toast } from 'sonner'
import { ImageGallery } from '@/components/upload/ImageGallery'

export default function DetalleSolicitudPage() {
  const router = useRouter()
  const params = useParams()
  const solicitudId = params.id as string
  
  const [user, setUser] = useState<any>(null)
  const [solicitud, setSolicitud] = useState<any>(null)
  const [presupuestos, setPresupuestos] = useState<any[]>([])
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
      
      fetchData()
    } else {
      router.push('/login')
    }
  }, [router, solicitudId])

  const fetchData = async () => {
    try {
      // Obtener presupuestos
      const response = await fetch(`/api/presupuestos?solicitudId=${solicitudId}`)
      const data = await response.json()
      
      if (data.success) {
        setPresupuestos(data.presupuestos)
      }

      // Obtener detalles de la solicitud
      const resSolicitud = await fetch(`/api/solicitudes/${solicitudId}`)
      const dataSolicitud = await resSolicitud.json()
      
      if (dataSolicitud.success) {
        setSolicitud(dataSolicitud.solicitud)
      }
    } catch (error) {
      console.error('Error al cargar datos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAceptarPresupuesto = async (presupuestoId: string) => {
    if (!confirm('¿Estás seguro de aceptar este presupuesto? Los demás serán rechazados automáticamente.')) {
      return
    }

    try {
      const response = await fetch(`/api/presupuestos/${presupuestoId}/aceptar`, {
        method: 'POST',
      })

      const data = await response.json()

      if (data.success) {
        toast.success('¡Presupuesto aceptado!')
        fetchData()
      } else {
        throw new Error(data.error)
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al aceptar presupuesto')
    }
  }

  const handleRechazarPresupuesto = async (presupuestoId: string) => {
    if (!confirm('¿Estás seguro de rechazar este presupuesto?')) {
      return
    }

    try {
      const response = await fetch(`/api/presupuestos/${presupuestoId}/rechazar`, {
        method: 'POST',
      })

      const data = await response.json()

      if (data.success) {
        toast.success('Presupuesto rechazado')
        fetchData()
      } else {
        throw new Error(data.error)
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al rechazar presupuesto')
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

  // Ordenar presupuestos: primero los no inflados, luego por precio
  const presupuestosOrdenados = [...presupuestos].sort((a, b) => {
    if (a.esInflado && !b.esInflado) return 1
    if (!a.esInflado && b.esInflado) return -1
    return a.monto - b.monto
  })

  const presupuestoMasBajo = presupuestos.length > 0 
    ? presupuestos.reduce((min, p) => p.monto < min ? p.monto : min, presupuestos[0].monto)
    : 0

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
            <Link href="/cliente/solicitudes">
              <Button variant="ghost">Mis Solicitudes</Button>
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
        ) : (
          <>
            {/* Información de la solicitud */}
            {solicitud && (
              <div className="bg-white p-6 rounded-lg shadow mb-6">
                <h2 className="text-2xl font-bold mb-4">{solicitud.titulo}</h2>
                <p className="text-gray-700 mb-4">{solicitud.descripcion}</p>
                
                <div className="grid md:grid-cols-2 gap-4 text-sm mb-4">
                  <div>📍 {solicitud.direccion}, {solicitud.ciudad}</div>
                  <div>📅 Creado: {formatDate(solicitud.createdAt)}</div>
                  {solicitud.fechaPreferida && (
                    <div>🗓️ Fecha preferida: {formatDate(solicitud.fechaPreferida)}</div>
                  )}
                  <div>
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      ESTADOS_SOLICITUD[solicitud.estado as keyof typeof ESTADOS_SOLICITUD].color
                    }`}>
                      {ESTADOS_SOLICITUD[solicitud.estado as keyof typeof ESTADOS_SOLICITUD].label}
                    </span>
                  </div>
                </div>

                {/* Galería de imágenes */}
                {solicitud.imagenes && solicitud.imagenes.length > 0 && (
                  <div className="mt-6 pt-6 border-t">
                    <ImageGallery images={solicitud.imagenes} title="Fotos del problema" />
                  </div>
                )}
              </div>
            )}

            {/* Sección de presupuestos */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold mb-2">Presupuestos Recibidos</h2>
              <p className="text-gray-600">Compara y elige el mejor presupuesto</p>
            </div>

            {presupuestos.length === 0 ? (
              <div className="bg-white p-12 rounded-lg shadow text-center">
                <p className="text-gray-600 mb-2">Aún no has recibido presupuestos</p>
                <p className="text-sm text-gray-500">Los técnicos interesados enviarán sus propuestas pronto</p>
              </div>
            ) : (
              <>
                {/* Resumen */}
                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Total de presupuestos</p>
                    <p className="text-2xl font-bold text-blue-600">{presupuestos.length}</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Presupuesto más bajo</p>
                    <p className="text-2xl font-bold text-green-600">{formatCurrency(presupuestoMasBajo)}</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Precio promedio</p>
                    <p className="text-2xl font-bold text-gray-600">
                      {formatCurrency(presupuestos.reduce((sum, p) => sum + p.monto, 0) / presupuestos.length)}
                    </p>
                  </div>
                </div>

                {/* Lista de presupuestos */}
                <div className="space-y-4">
                  {presupuestosOrdenados.map((presupuesto) => (
                    <div 
                      key={presupuesto.id} 
                      className={`bg-white p-6 rounded-lg shadow ${
                        presupuesto.monto === presupuestoMasBajo ? 'ring-2 ring-green-500' : ''
                      } ${presupuesto.esInflado ? 'border-l-4 border-red-500' : ''}`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Link href={`/perfil-tecnico/${presupuesto.tecnico.id}`}>
                              <h3 className="text-xl font-semibold hover:text-blue-600 cursor-pointer">
                                {presupuesto.tecnico.nombre} {presupuesto.tecnico.apellido}
                              </h3>
                            </Link>
                            {presupuesto.monto === presupuestoMasBajo && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                                💰 MÁS ECONÓMICO
                              </span>
                            )}
                            {presupuesto.esInflado && (
                              <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded">
                                ⚠️ PRECIO ALTO (+{presupuesto.porcentajeInflado?.toFixed(0)}%)
                              </span>
                            )}
                          </div>

                          {presupuesto.tecnico.perfilTecnico && (
                            <div className="flex gap-4 text-sm text-gray-600 mb-3">
                              {presupuesto.tecnico.perfilTecnico.experienciaAnios && (
                                <span>📅 {presupuesto.tecnico.perfilTecnico.experienciaAnios} años</span>
                              )}
                              <span>✅ {presupuesto.tecnico.perfilTecnico.serviciosCompletados} trabajos</span>
                              {presupuesto.tecnico.perfilTecnico.promedioCalificacion && (
                                <Link href={`/perfil-tecnico/${presupuesto.tecnico.id}`}>
                                  <span className="text-yellow-600 hover:text-yellow-700 cursor-pointer">
                                    ⭐ {presupuesto.tecnico.perfilTecnico.promedioCalificacion.toFixed(1)}
                                  </span>
                                </Link>
                              )}
                            </div>
                          )}

                          <p className="text-gray-700 mb-3">{presupuesto.descripcion}</p>

                          <div className="grid md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="font-semibold">⏱️ Tiempo estimado:</span> {presupuesto.tiempoEstimado}
                            </div>
                            {presupuesto.materiales && (
                              <div>
                                <span className="font-semibold">🛠️ Materiales:</span> {presupuesto.materiales}
                              </div>
                            )}
                            {presupuesto.garantia && (
                              <div>
                                <span className="font-semibold">✅ Garantía:</span> {presupuesto.garantia}
                              </div>
                            )}
                            <div>
                              <span className="font-semibold">📅 Válido hasta:</span> {formatDate(presupuesto.validoHasta)}
                            </div>
                          </div>
                        </div>

                        <div className="ml-6 text-right">
                          <p className="text-3xl font-bold text-blue-600">{formatCurrency(presupuesto.monto)}</p>
                          <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm ${
                            ESTADOS_PRESUPUESTO[presupuesto.estado as keyof typeof ESTADOS_PRESUPUESTO].color
                          }`}>
                            {ESTADOS_PRESUPUESTO[presupuesto.estado as keyof typeof ESTADOS_PRESUPUESTO].label}
                          </span>
                        </div>
                      </div>

                      {presupuesto.estado === 'ENVIADO' && (
                        <div className="flex gap-2 pt-4 border-t">
                          <Button 
                            onClick={() => handleAceptarPresupuesto(presupuesto.id)}
                            className="flex-1"
                          >
                            ✅ Aceptar Presupuesto
                          </Button>
                          <Button 
                            onClick={() => handleRechazarPresupuesto(presupuesto.id)}
                            variant="outline"
                            className="flex-1"
                          >
                            ❌ Rechazar
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  )
}
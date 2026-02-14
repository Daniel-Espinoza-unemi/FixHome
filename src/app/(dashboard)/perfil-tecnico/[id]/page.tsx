'use client'

import { Button } from '@/components/ui/button'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'

export default function PerfilTecnicoPage() {
  const router = useRouter()
  const params = useParams()
  const tecnicoId = params.id as string
  
  const [user, setUser] = useState<any>(null)
  const [calificaciones, setCalificaciones] = useState<any[]>([])
  const [estadisticas, setEstadisticas] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const userData = JSON.parse(userStr)
      setUser(userData)
      fetchData()
    } else {
      router.push('/login')
    }
  }, [router, tecnicoId])

  const fetchData = async () => {
    try {
      // Obtener calificaciones
      const responseCalif = await fetch(`/api/calificaciones?tecnicoId=${tecnicoId}`)
      const dataCalif = await responseCalif.json()
      
      if (dataCalif.success) {
        setCalificaciones(dataCalif.calificaciones || [])
      }

      // Obtener estadísticas
      const responseEst = await fetch(`/api/calificaciones?tecnicoId=${tecnicoId}&estadisticas=true`)
      const dataEst = await responseEst.json()
      
      if (dataEst.success) {
        setEstadisticas(dataEst.estadisticas)
      }
    } catch (error) {
      console.error('Error al cargar datos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    localStorage.removeItem('user')
    router.push('/')
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`text-xl ${
              star <= rating ? 'text-yellow-400' : 'text-gray-300'
            }`}
          >
            ★
          </span>
        ))}
      </div>
    )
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
            <Button onClick={() => router.back()} variant="ghost">
              ← Volver
            </Button>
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
            <p>Cargando calificaciones...</p>
          </div>
        ) : (
          <>
            {/* Estadísticas */}
            {estadisticas && (
              <div className="bg-white p-8 rounded-lg shadow mb-8">
                <h2 className="text-2xl font-bold mb-6">Resumen de Calificaciones</h2>
                
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Promedio general */}
                  <div className="text-center">
                    <p className="text-6xl font-bold text-blue-600 mb-2">
                      {estadisticas.promedioGeneral.toFixed(1)}
                    </p>
                    {renderStars(Math.round(estadisticas.promedioGeneral))}
                    <p className="text-gray-600 mt-2">
                      Basado en {estadisticas.totalCalificaciones} calificación(es)
                    </p>
                  </div>

                  {/* Distribución */}
                  <div className="space-y-2">
                    <h3 className="font-semibold mb-3">Distribución</h3>
                    {[5, 4, 3, 2, 1].map((stars) => (
                      <div key={stars} className="flex items-center gap-3">
                        <span className="w-12 text-sm">{stars} ★</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-yellow-400 h-2 rounded-full"
                            style={{
                              width: `${
                                estadisticas.totalCalificaciones > 0
                                  ? (estadisticas.distribucion[stars] / estadisticas.totalCalificaciones) * 100
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                        <span className="w-12 text-sm text-gray-600">
                          {estadisticas.distribucion[stars]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Categorías específicas */}
                {(estadisticas.promedioPuntualidad > 0 || 
                  estadisticas.promedioCalidad > 0 || 
                  estadisticas.promedioComunicacion > 0 || 
                  estadisticas.promedioPrecioJusto > 0) && (
                  <div className="grid md:grid-cols-4 gap-4 mt-8 pt-8 border-t">
                    {estadisticas.promedioPuntualidad > 0 && (
                      <div className="text-center">
                        <p className="text-sm text-gray-600 mb-2">⏰ Puntualidad</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {estadisticas.promedioPuntualidad.toFixed(1)}
                        </p>
                      </div>
                    )}
                    {estadisticas.promedioCalidad > 0 && (
                      <div className="text-center">
                        <p className="text-sm text-gray-600 mb-2">✨ Calidad</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {estadisticas.promedioCalidad.toFixed(1)}
                        </p>
                      </div>
                    )}
                    {estadisticas.promedioComunicacion > 0 && (
                      <div className="text-center">
                        <p className="text-sm text-gray-600 mb-2">💬 Comunicación</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {estadisticas.promedioComunicacion.toFixed(1)}
                        </p>
                      </div>
                    )}
                    {estadisticas.promedioPrecioJusto > 0 && (
                      <div className="text-center">
                        <p className="text-sm text-gray-600 mb-2">💰 Precio justo</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {estadisticas.promedioPrecioJusto.toFixed(1)}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Lista de calificaciones */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4">
                Calificaciones ({calificaciones.length})
              </h2>
            </div>

            {calificaciones.length === 0 ? (
              <div className="bg-white p-12 rounded-lg shadow text-center">
                <p className="text-gray-600">Este técnico aún no tiene calificaciones</p>
              </div>
            ) : (
              <div className="space-y-4">
                {calificaciones.map((calificacion) => (
                  <div key={calificacion.id} className="bg-white p-6 rounded-lg shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold">
                          {calificacion.calificador.nombre} {calificacion.calificador.apellido}
                        </p>
                        <p className="text-sm text-gray-600">
                          {calificacion.solicitud.titulo}
                        </p>
                      </div>
                      <p className="text-sm text-gray-500">
                        {formatDate(calificacion.createdAt)}
                      </p>
                    </div>

                    <div className="mb-3">
                      {renderStars(calificacion.puntuacion)}
                    </div>

                    {calificacion.comentario && (
                      <p className="text-gray-700 mb-3">{calificacion.comentario}</p>
                    )}

                    {/* Categorías específicas */}
                    {(calificacion.puntualidad || calificacion.calidad || 
                      calificacion.comunicacion || calificacion.precioJusto) && (
                      <div className="flex gap-6 text-sm text-gray-600 pt-3 border-t">
                        {calificacion.puntualidad && (
                          <span>⏰ Puntualidad: {calificacion.puntualidad}/5</span>
                        )}
                        {calificacion.calidad && (
                          <span>✨ Calidad: {calificacion.calidad}/5</span>
                        )}
                        {calificacion.comunicacion && (
                          <span>💬 Comunicación: {calificacion.comunicacion}/5</span>
                        )}
                        {calificacion.precioJusto && (
                          <span>💰 Precio: {calificacion.precioJusto}/5</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
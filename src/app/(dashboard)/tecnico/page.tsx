'use client'

import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function TecnicoDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [estadisticas, setEstadisticas] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const userData = JSON.parse(userStr)
      setUser(userData)
      fetchEstadisticas(userData.id)
    } else {
      router.push('/login')
    }
  }, [router])

  const fetchEstadisticas = async (userId: string) => {
    try {
      const response = await fetch(`/api/calificaciones?tecnicoId=${userId}&estadisticas=true`)
      const data = await response.json()
      
      if (data.success) {
        setEstadisticas(data.estadisticas)
      }
    } catch (error) {
      console.error('Error al cargar estadísticas:', error)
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
      <div className="flex gap-1 justify-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`text-2xl ${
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
            <span className="text-sm text-gray-600">
              Hola, {user.nombre} {user.apellido}
            </span>
            <Button onClick={handleLogout} variant="outline">
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Panel de Técnico</h2>
          <p className="text-gray-600">Gestiona tus servicios y presupuestos</p>
        </div>

        {/* Calificaciones */}
        {!loading && estadisticas && estadisticas.totalCalificaciones > 0 && (
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold mb-2">Tu Calificación</h3>
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-5xl font-bold">{estadisticas.promedioGeneral.toFixed(1)}</p>
                    {renderStars(Math.round(estadisticas.promedioGeneral))}
                  </div>
                  <div className="text-sm opacity-90">
                    <p>{estadisticas.totalCalificaciones} calificación(es)</p>
                  </div>
                </div>
              </div>
              <Link href={`/perfil-tecnico/${user.id}`}>
                <Button variant="outline" className="bg-white text-blue-600 hover:bg-gray-100">
                  Ver Todas las Calificaciones →
                </Button>
              </Link>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Solicitudes Disponibles</h3>
            <p className="text-3xl font-bold text-blue-600">0</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Presupuestos Enviados</h3>
            <p className="text-3xl font-bold text-orange-600">0</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Trabajos Completados</h3>
            <p className="text-3xl font-bold text-green-600">
              {estadisticas?.totalCalificaciones || 0}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-4">Acciones Rápidas</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <Link href="/tecnico/solicitudes">
              <Button className="h-20 w-full">
                🔍 Buscar Nuevas Solicitudes
              </Button>
            </Link>
            <Link href="/tecnico/mis-trabajos">
              <Button variant="outline" className="h-20 w-full">
                📋 Ver Mis Trabajos
              </Button>
            </Link>
            <Link href={`/perfil-tecnico/${user.id}`}>
              <Button variant="outline" className="h-20 w-full">
                ⭐ Ver Mis Calificaciones
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
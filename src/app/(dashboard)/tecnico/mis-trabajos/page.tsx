'use client'

import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { formatDate, formatCurrency } from '@/lib/utils'
import { ESTADOS_PRESUPUESTO } from '@/config/constants'
import Link from 'next/link'

export default function MisTrabajosPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [presupuestos, setPresupuestos] = useState<any[]>([])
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
      
      fetchPresupuestos()
    } else {
      router.push('/login')
    }
  }, [router])

  const fetchPresupuestos = async () => {
    try {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        const userData = JSON.parse(userStr)
        const response = await fetch(`/api/presupuestos?tecnicoId=${userData.id}`)
        const data = await response.json()
        
        if (data.success) {
          setPresupuestos(data.presupuestos)
        }
      }
    } catch (error) {
      console.error('Error al cargar presupuestos:', error)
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

  const presupuestosEnviados = presupuestos.filter(p => p.estado === 'ENVIADO')
  const presupuestosAceptados = presupuestos.filter(p => p.estado === 'ACEPTADO')
  const presupuestosRechazados = presupuestos.filter(p => p.estado === 'RECHAZADO')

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
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Mis Presupuestos</h2>
          <p className="text-gray-600">Gestiona todos los presupuestos que has enviado</p>
        </div>

        {/* Estadísticas */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm text-gray-600 mb-2">Presupuestos Enviados</h3>
            <p className="text-3xl font-bold text-blue-600">{presupuestosEnviados.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm text-gray-600 mb-2">Presupuestos Aceptados</h3>
            <p className="text-3xl font-bold text-green-600">{presupuestosAceptados.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm text-gray-600 mb-2">Presupuestos Rechazados</h3>
            <p className="text-3xl font-bold text-red-600">{presupuestosRechazados.length}</p>
          </div>
        </div>

        {/* Lista de presupuestos */}
        {loading ? (
          <div className="text-center py-12">
            <p>Cargando presupuestos...</p>
          </div>
        ) : presupuestos.length === 0 ? (
          <div className="bg-white p-12 rounded-lg shadow text-center">
            <p className="text-gray-600 mb-4">No has enviado presupuestos aún</p>
            <Link href="/tecnico/solicitudes">
              <Button>Buscar Solicitudes</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {presupuestos.map((presupuesto) => (
              <div key={presupuesto.id} className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2">{presupuesto.solicitud.titulo}</h3>
                    <p className="text-gray-600 mb-2">{presupuesto.descripcion}</p>
                    <div className="flex gap-4 text-sm text-gray-500">
                      <span>📍 {presupuesto.solicitud.ciudad}, {presupuesto.solicitud.provincia}</span>
                      <span>📅 Enviado: {formatDate(presupuesto.createdAt)}</span>
                      <span>⏱️ {presupuesto.tiempoEstimado}</span>
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <p className="text-2xl font-bold text-blue-600 mb-2">
                      {formatCurrency(presupuesto.monto)}
                    </p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm ${
                      ESTADOS_PRESUPUESTO[presupuesto.estado as keyof typeof ESTADOS_PRESUPUESTO].color
                    }`}>
                      {ESTADOS_PRESUPUESTO[presupuesto.estado as keyof typeof ESTADOS_PRESUPUESTO].label}
                    </span>
                  </div>
                </div>

                {presupuesto.esInflado && (
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 mb-3">
                    <p className="text-sm text-yellow-800">
                      ⚠️ Tu presupuesto está {presupuesto.porcentajeInflado?.toFixed(0)}% por encima del promedio
                    </p>
                  </div>
                )}

                {presupuesto.materiales && (
                  <div className="text-sm text-gray-600 mb-2">
                    <span className="font-semibold">🛠️ Materiales:</span> {presupuesto.materiales}
                  </div>
                )}
                
                {presupuesto.garantia && (
                  <div className="text-sm text-gray-600">
                    <span className="font-semibold">✅ Garantía:</span> {presupuesto.garantia}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
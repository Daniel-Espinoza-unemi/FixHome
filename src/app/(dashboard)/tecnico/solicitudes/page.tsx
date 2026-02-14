'use client'

import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { CATEGORIAS_SERVICIO, PROVINCIAS_ECUADOR } from '@/config/constants'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import { EnviarPresupuestoDialog } from '@/components/presupuestos/EnviarPresupuestoDialog'

export default function SolicitudesDisponiblesPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [solicitudes, setSolicitudes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filtros, setFiltros] = useState({
    categoria: 'todas',
    provincia: 'todas',
  })

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const userData = JSON.parse(userStr)
      setUser(userData)
      
      if (userData.role !== 'TECNICO') {
        router.push('/cliente')
        return
      }
      
      fetchSolicitudes()
    } else {
      router.push('/login')
    }
  }, [router])

  const fetchSolicitudes = async () => {
    try {
      const params = new URLSearchParams({ tipo: 'disponibles' })
      
      if (filtros.categoria !== 'todas') {
        params.append('categoria', filtros.categoria)
      }
      if (filtros.provincia !== 'todas') {
        params.append('provincia', filtros.provincia)
      }

      const response = await fetch(`/api/solicitudes?${params}`)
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

  const handleFiltroChange = (field: string, value: string) => {
    setFiltros({ ...filtros, [field]: value })
  }

  const aplicarFiltros = () => {
    setLoading(true)
    fetchSolicitudes()
  }

  const limpiarFiltros = () => {
    setFiltros({ categoria: 'todas', provincia: 'todas' })
    setLoading(true)
    setTimeout(() => fetchSolicitudes(), 100)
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
          <h2 className="text-3xl font-bold mb-2">Solicitudes Disponibles</h2>
          <p className="text-gray-600">Encuentra trabajos cerca de ti y envía presupuestos</p>
        </div>

        {/* Filtros */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h3 className="font-semibold mb-4">Filtros</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Select
                value={filtros.categoria}
                onValueChange={(value) => handleFiltroChange('categoria', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todas las categorías" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas las categorías</SelectItem>
                  {CATEGORIAS_SERVICIO.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.icon} {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Select
                value={filtros.provincia}
                onValueChange={(value) => handleFiltroChange('provincia', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todas las provincias" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas las provincias</SelectItem>
                  {PROVINCIAS_ECUADOR.map((prov) => (
                    <SelectItem key={prov} value={prov}>
                      {prov}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={aplicarFiltros} className="flex-1">
                Aplicar
              </Button>
              <Button onClick={limpiarFiltros} variant="outline">
                Limpiar
              </Button>
            </div>
          </div>
        </div>

        {/* Lista de solicitudes */}
        {loading ? (
          <div className="text-center py-12">
            <p>Cargando solicitudes...</p>
          </div>
        ) : solicitudes.length === 0 ? (
          <div className="bg-white p-12 rounded-lg shadow text-center">
            <p className="text-gray-600">No hay solicitudes disponibles con estos filtros</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {solicitudes.map((solicitud) => (
              <div key={solicitud.id} className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-semibold">{solicitud.titulo}</h3>
                      {solicitud.urgente && (
                        <span className="text-red-600 text-sm font-semibold">🚨 URGENTE</span>
                      )}
                    </div>
                    <p className="text-gray-600 mb-3">{solicitud.descripcion}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <span>📍 {solicitud.ciudad}, {solicitud.provincia}</span>
                      <span>📅 {formatDate(solicitud.createdAt)}</span>
                      <span>👁️ {solicitud.vistas} vistas</span>
                      {solicitud.imagenes && solicitud.imagenes.length > 0 && (
                        <span>📸 {solicitud.imagenes.length} foto(s)</span>
                      )}
                    </div>
                  </div>
                  <div className="ml-4">
                    <span className="inline-block px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                      {solicitud.categoria}
                    </span>
                  </div>
                </div>

                {solicitud.fechaPreferida && (
                  <div className="mb-3 text-sm text-gray-600">
                    🗓️ Fecha preferida: {formatDate(solicitud.fechaPreferida)}
                    {solicitud.horaPreferida && ` a las ${solicitud.horaPreferida}`}
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="text-sm text-gray-600">
                    💰 {solicitud._count.presupuestos} presupuesto(s) enviado(s)
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/tecnico/solicitudes/${solicitud.id}`}>
                      <Button variant="outline" size="sm">
                        Ver Detalles
                      </Button>
                    </Link>
                    <EnviarPresupuestoDialog 
                      solicitud={solicitud}
                      onSuccess={fetchSolicitudes}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
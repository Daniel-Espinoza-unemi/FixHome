import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏠</span>
            <h1 className="text-2xl font-bold text-blue-600">FixHome</h1>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Iniciar Sesión</Button>
            </Link>
            <Link href="/register">
              <Button>Registrarse</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-5xl font-bold mb-6">
          Encuentra Técnicos Profesionales
          <br />
          <span className="text-blue-600">para tu Hogar</span>
        </h2>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Conectamos a los mejores técnicos con clientes que necesitan servicios
          de calidad para el hogar en Ecuador.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/register?role=cliente">
            <Button size="lg" className="text-lg px-8">
              Solicitar un Servicio
            </Button>
          </Link>
          <Link href="/register?role=tecnico">
            <Button size="lg" variant="outline" className="text-lg px-8">
              Ofrecer tus Servicios
            </Button>
          </Link>
        </div>
      </section>

      {/* Services Section */}
      <section className="bg-gray-50 py-20">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12">
            Servicios Disponibles
          </h3>
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[
              { icon: '🔧', name: 'Plomería' },
              { icon: '⚡', name: 'Electricidad' },
              { icon: '🪚', name: 'Carpintería' },
              { icon: '🎨', name: 'Pintura' },
              { icon: '🧱', name: 'Albañilería' },
              { icon: '🔐', name: 'Cerrajería' },
              { icon: '🌱', name: 'Jardinería' },
              { icon: '❄️', name: 'Refrigeración' },
            ].map((service) => (
              <div
                key={service.name}
                className="bg-white p-6 rounded-lg shadow-sm text-center hover:shadow-md transition-shadow"
              >
                <div className="text-4xl mb-3">{service.icon}</div>
                <h4 className="font-semibold">{service.name}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12">
            ¿Cómo Funciona?
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h4 className="text-xl font-semibold mb-2">Publica tu Solicitud</h4>
              <p className="text-gray-600">
                Describe el servicio que necesitas con detalles y fotos
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h4 className="text-xl font-semibold mb-2">Recibe Presupuestos</h4>
              <p className="text-gray-600">
                Los técnicos cercanos te enviarán sus propuestas
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h4 className="text-xl font-semibold mb-2">Contrata con Confianza</h4>
              <p className="text-gray-600">
                Elige el mejor presupuesto y califica el servicio
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-4">
            ¿Listo para Empezar?
          </h3>
          <p className="text-xl mb-8">
            Únete a miles de usuarios satisfechos en FixHome
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary" className="text-lg px-8">
              Crear Cuenta Gratis
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2026 FixHome. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
#  FixHome - Marketplace de Servicios del Hogar
Plataforma web que conecta clientes con técnicos especializados en servicios del hogar en Ecuador.

## Stack Tecnológico

- **Frontend:** Next.js 15, React 19, TypeScript
- **Backend:** Next.js API Routes
- **Base de Datos:** PostgreSQL 17 + Prisma ORM
- **Autenticación:** JWT (jose)
- **Imágenes:** Cloudinary
- **UI:** Tailwind CSS + shadcn/ui

## 📋 Funcionalidades

 Sistema de autenticación (Cliente/Técnico)  
 Gestión de solicitudes de servicio con imágenes  
 Sistema de presupuestos con detector de precios inflados  
 Calificaciones y reseñas de técnicos  
 Galería de imágenes con zoom  
 Perfiles públicos de técnicos  

##  Instalación

### 1. Clonar el repositorio

\`\`\`bash
git clone https://github.com/TU_USUARIO/fixhome.git
cd fixhome
\`\`\`

### 2. Instalar dependencias

\`\`\`bash
npm install
\`\`\`

### 3. Configurar variables de entorno

Copia el archivo de ejemplo y configura tus credenciales:

\`\`\`bash
cp .env.example .env.local
\`\`\`

Edita `.env.local` con tus credenciales:

\`\`\`env
# Database (cambia con tus datos)
DATABASE_URL="postgresql://postgres:1234@localhost:5432/fixhome?schema=public"

# JWT Secret (genera uno nuevo)
JWT_SECRET=tu-clave-secreta-muy-segura

# Cloudinary (tus credenciales)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
\`\`\`

### 4. Configurar base de datos

\`\`\`bash
# Crear base de datos en PostgreSQL
createdb fixhome

# Ejecutar migraciones
npx prisma migrate dev

# (Opcional) Abrir Prisma Studio
npx prisma studio
\`\`\`

### 5. Ejecutar en desarrollo

\`\`\`bash
npm run dev
\`\`\`

Abre [http://localhost:3000](http://localhost:3000)

##  Estructura del Proyecto

\`\`\`
fixhome/
├── src/
│   ├── app/              # Páginas y API routes
│   ├── components/       # Componentes React
│   ├── lib/             # Utilidades y configuración
│   ├── services/        # Lógica de negocio
│   └── config/          # Constantes
├── prisma/
│   └── schema.prisma    # Esquema de base de datos
└── public/              # Archivos estáticos
\`\`\`

## 👥 Usuarios de Prueba

**Cliente:**
- Email: juan@gmail.com
- Rol: CLIENTE

**Técnico:**
- Email: d@gmail.com
- Rol: TECNICO

##  Seguridad

- Las contraseñas se hashean con bcrypt
- JWT con cookies HTTP-only
- Validación server-side en todas las APIs
- Protección contra SQL injection (Prisma ORM)

##  Scripts Disponibles

\`\`\`bash
npm run dev        # Desarrollo
npm run build      # Build producción
npm start          # Iniciar producción
npx prisma studio  # Abrir gestor de BD
\`\`\`


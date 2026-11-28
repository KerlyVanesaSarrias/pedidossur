# PedidosSur

Aplicación web para la gestión de pedidos, inventario y despachos de la Distribuidora Surcolombiana de Alimentos S.A.S. (caso de estudio).

Actividad 4 de Desarrollo de Aplicaciones Web, Corporación Universitaria Iberoamericana. Autora: Kerly Vanessa Sarrias Rojas.

El documento de la actividad (Normas APA 7) está en [`docs/`](docs/).

## Tecnologías

| Parte | Tecnología |
|---|---|
| Back-end | NestJS 11, TypeORM, JWT, class-validator |
| Documentación de la API | Swagger / OpenAPI (`@nestjs/swagger`) |
| Base de datos | PostgreSQL en producción, SQLite en desarrollo |
| Front-end | React 19 + Vite, React Router 7, Axios, Context API y hooks |

## Estructura

```
pedidossur/
├── backend/            API REST (NestJS)
│   └── src/
│       ├── auth/       login con JWT y guard de roles
│       ├── productos/  CRUD de productos
│       ├── clientes/   CRUD de clientes
│       ├── pedidos/    pedidos, detalle y cambios de estado
│       ├── reportes/   indicadores para la pantalla de inicio
│       └── database/   datos de prueba
├── frontend/           interfaz web (React)
│   └── src/
│       ├── api/        instancia de Axios y servicios
│       ├── context/    AuthContext (sesión)
│       ├── hooks/      useApi (useState + useEffect)
│       ├── components/ Layout, RutaPrivada
│       └── pages/      Login, Inicio, Productos, Clientes, Pedidos, NuevoPedido...
├── docs/               documento Word y capturas
└── docker-compose.yml  PostgreSQL + API
```

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior.

**1. API**

```bash
cd backend
npm install
npm run start:dev
```

La API queda en `http://localhost:3100/api` y la documentación Swagger en `http://localhost:3100/api/docs`.
Por defecto usa SQLite (archivo `pedidossur.db`) y carga datos de prueba la primera vez.

**2. Front-end** (en otra terminal)

```bash
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173`.

**Usuarios de prueba** (contraseña `Sur2026*`):

| Correo | Rol | Puede |
|---|---|---|
| gerente@pedidossur.co | Gerente | todo |
| vendedor@pedidossur.co | Vendedor | registrar pedidos y clientes |
| bodega@pedidossur.co | Bodega | cambiar estados de pedidos y ajustar inventario |

### Con PostgreSQL (Docker)

```bash
docker compose up --build
```

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| POST | /api/auth/login | Inicia sesión y devuelve el token |
| GET | /api/productos?buscar= | Lista productos |
| POST | /api/productos | Crea un producto (gerente, bodega) |
| PATCH | /api/productos/:id | Actualiza un producto |
| GET | /api/clientes | Lista clientes |
| POST | /api/clientes | Registra un cliente |
| GET | /api/pedidos?estado= | Lista pedidos |
| POST | /api/pedidos | Crea un pedido y descuenta inventario (vendedor, gerente) |
| PATCH | /api/pedidos/:id/estado | Cambia el estado (bodega, gerente) |
| GET | /api/reportes/resumen | Indicadores del inicio |

## Despliegue

- **API + base de datos:** Render (Web Service con el `Dockerfile` de `backend/` y una base PostgreSQL). Variables: `DB_TYPE=postgres`, `DATABASE_URL`, `DB_SSL=true`, `JWT_SECRET`, `CORS_ORIGIN`.
- **Front-end:** Netlify o Vercel. Comando `npm run build`, carpeta `dist`, variable `VITE_API_URL` con la URL pública de la API. El archivo `public/_redirects` hace que las rutas de React Router funcionen al recargar.

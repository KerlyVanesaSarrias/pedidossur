import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Cargando from './components/Cargando.jsx';
import RutaPrivada from './components/RutaPrivada.jsx';
import Presentacion from './pages/Presentacion.jsx';

// La página de presentación se carga de una vez porque es la primera que se ve.
// El resto se descarga solo cuando se visita (code splitting): así el primer
// archivo de JavaScript pesa menos y la portada aparece antes (sugerencia de Lighthouse).
const Layout = lazy(() => import('./components/Layout.jsx'));
const MovilLayout = lazy(() => import('./components/MovilLayout.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Inicio = lazy(() => import('./pages/Inicio.jsx'));
const Pedidos = lazy(() => import('./pages/Pedidos.jsx'));
const DetallePedido = lazy(() => import('./pages/DetallePedido.jsx'));
const NuevoPedido = lazy(() => import('./pages/NuevoPedido.jsx'));
const Inventario = lazy(() => import('./pages/Inventario.jsx'));
const Despachos = lazy(() => import('./pages/Despachos.jsx'));
const Reportes = lazy(() => import('./pages/Reportes.jsx'));
const Clientes = lazy(() => import('./pages/Clientes.jsx'));
const NoEncontrada = lazy(() => import('./pages/NoEncontrada.jsx'));
const RutaDelDia = lazy(() => import('./pages/movil/RutaDelDia.jsx'));
const TomarPedido = lazy(() => import('./pages/movil/TomarPedido.jsx'));
const PedidoEnviado = lazy(() => import('./pages/movil/PedidoEnviado.jsx'));
const Catalogo = lazy(() => import('./pages/movil/Catalogo.jsx'));
const Perfil = lazy(() => import('./pages/movil/Perfil.jsx'));

export default function App() {
  return (
    <Suspense fallback={<Cargando />}>
    <Routes>
      {/* Páginas públicas: la presentación del proyecto y el inicio de sesión */}
      <Route path="/" element={<Presentacion />} />
      <Route path="/login" element={<Login />} />

      {/* Todo lo que está dentro de RutaPrivada exige haber iniciado sesión */}
      <Route element={<RutaPrivada />}>
        {/* Versión de escritorio: menú lateral */}
        <Route element={<Layout />}>
          <Route path="/inicio" element={<Inicio />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/pedidos/:id" element={<DetallePedido />} />
          <Route path="/inventario" element={<Inventario />} />
          <Route path="/clientes" element={<Clientes />} />
          {/* Estas rutas además están limitadas por rol */}
          <Route element={<RutaPrivada roles={['VENDEDOR', 'GERENTE']} />}>
            <Route path="/pedidos/nuevo" element={<NuevoPedido />} />
          </Route>
          <Route element={<RutaPrivada roles={['BODEGA', 'GERENTE']} />}>
            <Route path="/despachos" element={<Despachos />} />
          </Route>
          <Route element={<RutaPrivada roles={['GERENTE']} />}>
            <Route path="/reportes" element={<Reportes />} />
          </Route>
        </Route>

        {/* Versión móvil del vendedor: barra inferior con cuatro opciones */}
        <Route element={<RutaPrivada roles={['VENDEDOR', 'GERENTE']} />}>
          <Route path="/movil" element={<MovilLayout />}>
            <Route index element={<RutaDelDia />} />
            <Route path="pedido/:clienteId" element={<TomarPedido />} />
            <Route path="pedido" element={<TomarPedido />} />
            <Route path="enviado/:id" element={<PedidoEnviado />} />
            <Route path="catalogo" element={<Catalogo />} />
            <Route path="perfil" element={<Perfil />} />
          </Route>
        </Route>
      </Route>

      {/* Direcciones viejas que se mantienen por compatibilidad */}
      <Route path="/productos" element={<Navigate to="/inventario" replace />} />
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
    </Suspense>
  );
}

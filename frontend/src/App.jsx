import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import RutaPrivada from './components/RutaPrivada.jsx';
import Clientes from './pages/Clientes.jsx';
import DetallePedido from './pages/DetallePedido.jsx';
import Inicio from './pages/Inicio.jsx';
import Login from './pages/Login.jsx';
import NoEncontrada from './pages/NoEncontrada.jsx';
import NuevoPedido from './pages/NuevoPedido.jsx';
import Pedidos from './pages/Pedidos.jsx';
import Productos from './pages/Productos.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Todo lo que está dentro de RutaPrivada exige haber iniciado sesión */}
      <Route element={<RutaPrivada />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/pedidos/:id" element={<DetallePedido />} />
          {/* Esta ruta además está limitada por rol */}
          <Route element={<RutaPrivada roles={['VENDEDOR', 'GERENTE']} />}>
            <Route path="/pedidos/nuevo" element={<NuevoPedido />} />
          </Route>
        </Route>
      </Route>

      <Route path="/inicio" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  );
}

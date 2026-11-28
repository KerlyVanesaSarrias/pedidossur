import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ROL_TEXTO = { GERENTE: 'Gerencia', VENDEDOR: 'Ventas', BODEGA: 'Bodega' };

export default function Layout() {
  const { usuario, logout, tieneRol } = useAuth();
  const navegar = useNavigate();

  function salir() {
    logout();
    navegar('/login');
  }

  return (
    <div className="app">
      <header className="barra">
        <span className="marca">PedidosSur</span>
        <nav>
          <NavLink to="/" end>Inicio</NavLink>
          <NavLink to="/pedidos" end>Pedidos</NavLink>
          {tieneRol('VENDEDOR', 'GERENTE') && <NavLink to="/pedidos/nuevo">Nuevo pedido</NavLink>}
          <NavLink to="/productos">Productos</NavLink>
          <NavLink to="/clientes">Clientes</NavLink>
        </nav>
        <div className="usuario">
          <span>
            {usuario.nombre} · <small>{ROL_TEXTO[usuario.rol]}</small>
          </span>
          <button className="secundario" onClick={salir}>Salir</button>
        </div>
      </header>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  );
}

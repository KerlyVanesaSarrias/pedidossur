import { Link } from 'react-router-dom';
import { reportesApi } from '../api/servicios.js';
import { Mensaje, pesos } from '../components/comunes.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';

export default function Inicio() {
  const { usuario } = useAuth();
  // useEffect (dentro de useApi): pide el resumen apenas se abre la página
  const { datos, cargando, error } = useApi(reportesApi.resumen);

  return (
    <section>
      <h2>Hola, {usuario.nombre.split(' ')[0]}</h2>
      <Mensaje>{error}</Mensaje>
      {cargando && <p className="sutil">Cargando indicadores…</p>}
      {datos && (
        <>
          <div className="indicadores">
            <div className="tarjeta indicador">
              <span>Ventas (sin cancelados)</span>
              <strong>{pesos(datos.ventas)}</strong>
            </div>
            <div className="tarjeta indicador">
              <span>Pedidos registrados</span>
              <strong>{datos.totalPedidos}</strong>
            </div>
            <Link to="/pedidos?estado=PENDIENTE" className="tarjeta indicador">
              <span>Pendientes por alistar</span>
              <strong>{datos.porEstado.PENDIENTE}</strong>
            </Link>
            <Link to="/pedidos?estado=DESPACHADO" className="tarjeta indicador">
              <span>En ruta</span>
              <strong>{datos.porEstado.DESPACHADO}</strong>
            </Link>
          </div>

          <h3>Productos por agotarse</h3>
          {datos.bajoStock.length === 0 ? (
            <p className="sutil">Todo el inventario está por encima del mínimo.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Código</th><th>Producto</th><th>Stock</th><th>Mínimo</th></tr>
              </thead>
              <tbody>
                {datos.bajoStock.map((p) => (
                  <tr key={p.id}>
                    <td>{p.codigo}</td>
                    <td>{p.nombre}</td>
                    <td className="alerta">{p.stock}</td>
                    <td>{p.stockMinimo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </section>
  );
}

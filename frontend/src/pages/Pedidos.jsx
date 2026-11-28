import { Link, useSearchParams } from 'react-router-dom';
import { pedidosApi } from '../api/servicios.js';
import { EstadoBadge, Mensaje, fecha, pesos } from '../components/comunes.jsx';
import { useApi } from '../hooks/useApi.js';

const ESTADOS = ['PENDIENTE', 'ALISTADO', 'DESPACHADO', 'ENTREGADO', 'CANCELADO'];

export default function Pedidos() {
  // El filtro vive en la URL (?estado=...), así se puede compartir o recargar sin perderlo
  const [params, setParams] = useSearchParams();
  const estado = params.get('estado') ?? '';
  const { datos: pedidos, cargando, error } = useApi(() => pedidosApi.listar(estado), [estado]);

  return (
    <section>
      <div className="encabezado">
        <h2>Pedidos</h2>
        <select value={estado} onChange={(e) => setParams(e.target.value ? { estado: e.target.value } : {})}>
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => (
            <option key={e} value={e}>{e.toLowerCase()}</option>
          ))}
        </select>
      </div>
      <Mensaje>{error}</Mensaje>
      {cargando && <p className="sutil">Cargando…</p>}
      {pedidos?.length === 0 && <p className="sutil">No hay pedidos con ese filtro.</p>}
      {pedidos?.length > 0 && (
        <table>
          <thead>
            <tr><th>#</th><th>Fecha</th><th>Cliente</th><th>Vendedor</th><th>Total</th><th>Estado</th></tr>
          </thead>
          <tbody>
            {pedidos.map((p) => (
              <tr key={p.id}>
                <td><Link to={`/pedidos/${p.id}`}>{p.id}</Link></td>
                <td>{fecha(p.fecha)}</td>
                <td><Link to={`/pedidos/${p.id}`}>{p.cliente.nombre}</Link></td>
                <td>{p.vendedor}</td>
                <td>{pesos(p.total)}</td>
                <td><EstadoBadge estado={p.estado} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

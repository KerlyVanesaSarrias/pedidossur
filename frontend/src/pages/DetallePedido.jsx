import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { mensajeDeError } from '../api/http.js';
import { pedidosApi } from '../api/servicios.js';
import { EstadoBadge, Mensaje, fecha, pesos } from '../components/comunes.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';

// Mismo flujo que valida el backend
const SIGUIENTE = {
  PENDIENTE: ['ALISTADO', 'CANCELADO'],
  ALISTADO: ['DESPACHADO', 'CANCELADO'],
  DESPACHADO: ['ENTREGADO'],
  ENTREGADO: [],
  CANCELADO: [],
};

export default function DetallePedido() {
  const { id } = useParams(); // parámetro dinámico de la ruta /pedidos/:id
  const { tieneRol } = useAuth();
  const { datos: pedido, cargando, error, setDatos } = useApi(() => pedidosApi.obtener(id), [id]);
  const [aviso, setAviso] = useState('');

  async function cambiar(estado) {
    if (estado === 'CANCELADO' && !confirm('¿Cancelar el pedido? Las unidades vuelven al inventario.')) return;
    try {
      setDatos(await pedidosApi.cambiarEstado(id, estado));
      setAviso('');
    } catch (err) {
      setAviso(mensajeDeError(err));
    }
  }

  if (cargando) return <p className="sutil">Cargando…</p>;
  if (error) return <Mensaje>{error}</Mensaje>;

  return (
    <section>
      <p><Link to="/pedidos">← Volver a pedidos</Link></p>
      <div className="encabezado">
        <h2>Pedido #{pedido.id}</h2>
        <EstadoBadge estado={pedido.estado} />
      </div>
      <div className="tarjeta datos">
        <p><b>Cliente:</b> {pedido.cliente.nombre} ({pedido.cliente.documento})</p>
        <p><b>Dirección:</b> {pedido.cliente.direccion}, {pedido.cliente.municipio}</p>
        <p><b>Contacto:</b> {pedido.cliente.contacto} · {pedido.cliente.telefono}</p>
        <p><b>Vendedor:</b> {pedido.vendedor} · <b>Fecha:</b> {fecha(pedido.fecha)}</p>
        {pedido.observaciones && <p><b>Observaciones:</b> {pedido.observaciones}</p>}
      </div>

      <table>
        <thead>
          <tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr>
        </thead>
        <tbody>
          {pedido.detalles.map((d) => (
            <tr key={d.id}>
              <td>{d.producto.nombre}</td>
              <td>{d.cantidad}</td>
              <td>{pesos(d.precioUnitario)}</td>
              <td>{pesos(d.subtotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td colSpan={3}>Total</td><td>{pesos(pedido.total)}</td></tr>
        </tfoot>
      </table>

      {tieneRol('BODEGA', 'GERENTE') && SIGUIENTE[pedido.estado].length > 0 && (
        <div className="acciones">
          {SIGUIENTE[pedido.estado].map((e) => (
            <button key={e} className={e === 'CANCELADO' ? 'peligro' : ''} onClick={() => cambiar(e)}>
              Marcar como {e.toLowerCase()}
            </button>
          ))}
        </div>
      )}
      <Mensaje>{aviso}</Mensaje>
    </section>
  );
}

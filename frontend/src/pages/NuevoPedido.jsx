import { useReducer, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../api/http.js';
import { clientesApi, pedidosApi, productosApi } from '../api/servicios.js';
import { Mensaje, pesos } from '../components/comunes.jsx';
import { useApi } from '../hooks/useApi.js';

/**
 * useReducer: el carrito del pedido tiene varias acciones (agregar, cambiar cantidad,
 * quitar, vaciar). Con un reducer toda esa lógica queda en un solo lugar.
 */
function carritoReducer(estado, accion) {
  switch (accion.tipo) {
    case 'agregar': {
      const existe = estado.find((i) => i.producto.id === accion.producto.id);
      if (existe) {
        return estado.map((i) =>
          i.producto.id === accion.producto.id ? { ...i, cantidad: i.cantidad + 1 } : i,
        );
      }
      return [...estado, { producto: accion.producto, cantidad: 1 }];
    }
    case 'cantidad':
      return estado.map((i) =>
        i.producto.id === accion.id ? { ...i, cantidad: Math.max(1, accion.cantidad) } : i,
      );
    case 'quitar':
      return estado.filter((i) => i.producto.id !== accion.id);
    case 'vaciar':
      return [];
    default:
      throw new Error(`Acción desconocida: ${accion.tipo}`);
  }
}

export default function NuevoPedido() {
  const navegar = useNavigate();
  const { datos: clientes } = useApi(clientesApi.listar);
  const { datos: productos } = useApi(() => productosApi.listar(), []);

  const [carrito, dispatch] = useReducer(carritoReducer, []);
  const [clienteId, setClienteId] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const total = carrito.reduce((s, i) => s + i.producto.precio * i.cantidad, 0);
  const disponibles = productos?.filter((p) => p.activo && p.stock > 0) ?? [];

  async function guardar() {
    setGuardando(true);
    setError('');
    try {
      const pedido = await pedidosApi.crear({
        clienteId: Number(clienteId),
        observaciones: observaciones || undefined,
        items: carrito.map((i) => ({ productoId: i.producto.id, cantidad: i.cantidad })),
      });
      dispatch({ tipo: 'vaciar' });
      navegar(`/pedidos/${pedido.id}`); // navegación programática al detalle recién creado
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section>
      <h2>Nuevo pedido</h2>
      <div className="dos-columnas">
        <div className="tarjeta">
          <h3>Catálogo</h3>
          <ul className="catalogo">
            {disponibles.map((p) => (
              <li key={p.id}>
                <span>
                  {p.nombre}
                  <small className="sutil"> · {pesos(p.precio)} · quedan {p.stock}</small>
                </span>
                <button className="secundario" onClick={() => dispatch({ tipo: 'agregar', producto: p })}>
                  Agregar
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="tarjeta">
          <h3>Resumen</h3>
          <label>
            Cliente
            <select value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
              <option value="">Selecciona un cliente…</option>
              {clientes?.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre} · {c.municipio}</option>
              ))}
            </select>
          </label>

          {carrito.length === 0 ? (
            <p className="sutil">Agrega productos desde el catálogo.</p>
          ) : (
            <table>
              <tbody>
                {carrito.map((i) => (
                  <tr key={i.producto.id}>
                    <td>{i.producto.nombre}</td>
                    <td>
                      <input
                        className="cantidad"
                        type="number"
                        min="1"
                        max={i.producto.stock}
                        value={i.cantidad}
                        onChange={(e) => dispatch({ tipo: 'cantidad', id: i.producto.id, cantidad: Number(e.target.value) })}
                      />
                    </td>
                    <td>{pesos(i.producto.precio * i.cantidad)}</td>
                    <td>
                      <button className="enlace" onClick={() => dispatch({ tipo: 'quitar', id: i.producto.id })}>Quitar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td colSpan={2}>Total</td><td colSpan={2}>{pesos(total)}</td></tr>
              </tfoot>
            </table>
          )}

          <label>
            Observaciones
            <input value={observaciones} onChange={(e) => setObservaciones(e.target.value)} placeholder="Opcional" />
          </label>
          <Mensaje>{error}</Mensaje>
          <button disabled={!clienteId || carrito.length === 0 || guardando} onClick={guardar}>
            {guardando ? 'Guardando…' : 'Registrar pedido'}
          </button>
        </div>
      </div>
    </section>
  );
}

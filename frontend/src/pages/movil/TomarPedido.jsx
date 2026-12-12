import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { mensajeDeError } from '../../api/http.js';
import { clientesApi, pedidosApi, productosApi } from '../../api/servicios.js';
import Icono from '../../components/Icono.jsx';
import Modal from '../../components/Modal.jsx';
import { Cantidad, Cargando, Mensaje, MiniaturaProducto, diaDe, pesos, sumarDias } from '../../components/comunes.jsx';
import { useApi } from '../../hooks/useApi.js';
import { useCarrito } from '../../hooks/useCarrito.js';

export default function TomarPedido() {
  const { clienteId } = useParams();
  const navegar = useNavigate();
  const { datos: clientes } = useApi(clientesApi.listar);
  const { datos: productos, cargando } = useApi(() => productosApi.listar(), []);
  // El mismo carrito (useReducer) que usa el formulario de escritorio, guardado por cliente
  const carrito = useCarrito(clienteId);
  const [buscar, setBuscar] = useState('');
  const [categoria, setCategoria] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  // Resumen antes de enviar (issue #12)
  const [revisando, setRevisando] = useState(false);

  // La pestaña "Pedido" de la barra inferior vuelve al último cliente atendido
  useEffect(() => {
    if (clienteId) sessionStorage.setItem('ps_ultimo_cliente', clienteId);
  }, [clienteId]);

  if (!clienteId) {
    return (
      <>
        <header className="mtop"><h2>Pedido</h2></header>
        <div className="done">
          <Icono nombre="ruta" tamano={40} />
          <p className="note" style={{ fontSize: 14 }}>Elige un cliente de tu ruta para tomarle el pedido.</p>
          <Link className="btn pri big" to="/movil">Ir a la ruta del día</Link>
        </div>
      </>
    );
  }

  const cliente = clientes?.find((c) => c.id === Number(clienteId));
  const activos = productos?.filter((p) => p.activo) ?? [];
  const categorias = [...new Set(activos.map((p) => p.categoria))].sort();
  const visibles = activos
    .filter((p) => (!categoria || p.categoria === categoria) && (!buscar || p.nombre.toLowerCase().includes(buscar.toLowerCase())))
    // Los agotados van al final
    .sort((a, b) => (a.stock === 0) - (b.stock === 0));
  const entrega = sumarDias(diaDe(), 1);
  const entregaTexto = new Date(`${entrega}T12:00:00`).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

  async function enviar() {
    setEnviando(true);
    setError('');
    try {
      const pedido = await pedidosApi.crear({
        clienteId: Number(clienteId),
        fechaEntrega: entrega,
        items: carrito.lineas.map((l) => ({ productoId: l.producto.id, cantidad: l.cantidad })),
      });
      carrito.vaciar();
      sessionStorage.removeItem('ps_ultimo_cliente');
      navegar(`/movil/enviado/${pedido.id}`, { replace: true });
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  }

  return (
    <>
      <header className="mtop">
        <Link className="back" to="/movil" aria-label="Volver a la ruta">
          <Icono nombre="volver" />
        </Link>
        <h2>{cliente?.nombre ?? 'Cliente'}</h2>
      </header>
      <div className="mbody">
        <div className="search" style={{ width: '100%', height: 40, background: 'var(--paper)' }}>
          <Icono nombre="buscar" tamano={16} />
          <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar producto" aria-label="Buscar producto" />
        </div>
        {/* Categorías como etiquetas que se deslizan */}
        <div className="chips">
          <button className={`chip ${categoria === '' ? 'on' : ''}`} onClick={() => setCategoria('')}>Todo</button>
          {categorias.map((c) => (
            <button key={c} className={`chip ${categoria === c ? 'on' : ''}`} onClick={() => setCategoria(c)}>{c}</button>
          ))}
        </div>
        {cargando && <Cargando />}
        <div className="card" style={{ padding: '4px 12px' }}>
          {visibles.map((p) => {
            const poco = p.stock > 0 && p.stock <= p.stockMinimo;
            return (
              <div className="prod" key={p.id}>
                <MiniaturaProducto producto={p} />
                <div className="t">
                  {p.nombre}
                  <small className={poco || p.stock === 0 ? 'warn' : ''}>
                    {p.stock === 0 ? 'Agotado' : `${pesos(p.precio)} · ${poco ? `quedan ${p.stock}` : `${p.stock} disp.`}`}
                  </small>
                </div>
                {/* Los agotados no tienen selector: no se pueden pedir */}
                {p.stock === 0 ? (
                  <span className="chip warn">Sin stock</span>
                ) : (
                  <Cantidad valor={carrito.cantidadDe(p.id)} max={p.stock} nombre={p.nombre} onMas={() => carrito.sumar(p)} onMenos={() => carrito.restar(p)} />
                )}
              </div>
            );
          })}
          {!cargando && visibles.length === 0 && <p className="vacio">No hay productos con ese filtro.</p>}
        </div>
        {!revisando && <Mensaje>{error}</Mensaje>}
      </div>
      {/* Barra fija del carrito, como en las apps de domicilios */}
      <div className="cartbar">
        <div className="t">
          {carrito.lineas.length} producto{carrito.lineas.length === 1 ? '' : 's'} · {carrito.unidades} und
          <b>{pesos(carrito.total)}</b>
        </div>
        <button className="btn pri" disabled={!carrito.lineas.length} onClick={() => setRevisando(true)}>
          Revisar pedido
        </button>
      </div>
      {revisando && (
        <Modal titulo="Revisa el pedido" onCerrar={() => !enviando && setRevisando(false)}>
          <p className="note" style={{ margin: 0 }}>
            {cliente?.nombre ?? 'Cliente'} · entrega el {entregaTexto}
          </p>
          <ul className="resumen-pedido">
            {carrito.lineas.map((l) => (
              <li key={l.producto.id}>
                <span>
                  {l.producto.nombre}
                  <small>{l.cantidad} × {pesos(l.producto.precio)}</small>
                </span>
                <b>{pesos(l.cantidad * l.producto.precio)}</b>
              </li>
            ))}
            <li className="total">
              <span>Total · {carrito.unidades} und</span>
              <b>{pesos(carrito.total)}</b>
            </li>
          </ul>
          <Mensaje>{error}</Mensaje>
          <div className="acciones-confirmar">
            <button type="button" className="btn" onClick={() => setRevisando(false)} disabled={enviando}>
              Seguir editando
            </button>
            <button type="button" className="btn pri" onClick={enviar} disabled={enviando}>
              {enviando ? 'Enviando…' : 'Confirmar y enviar'}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

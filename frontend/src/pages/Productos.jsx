import { useState } from 'react';
import { mensajeDeError } from '../api/http.js';
import { productosApi } from '../api/servicios.js';
import { Mensaje, pesos } from '../components/comunes.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';

const VACIO = { codigo: '', nombre: '', categoria: '', precio: '', stock: '', stockMinimo: '10' };

export default function Productos() {
  const { tieneRol } = useAuth();
  const puedeEditar = tieneRol('GERENTE', 'BODEGA');

  const [texto, setTexto] = useState('');
  const [buscar, setBuscar] = useState('');
  // Cada vez que cambia "buscar", useApi vuelve a pedir la lista
  const { datos: productos, cargando, error, recargar } = useApi(() => productosApi.listar(buscar), [buscar]);

  const [form, setForm] = useState(VACIO);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [aviso, setAviso] = useState({ tipo: 'ok', texto: '' });

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function crear(e) {
    e.preventDefault();
    try {
      await productosApi.crear({
        ...form,
        precio: Number(form.precio),
        stock: Number(form.stock),
        stockMinimo: Number(form.stockMinimo),
      });
      setForm(VACIO);
      setMostrarForm(false);
      setAviso({ tipo: 'ok', texto: 'Producto creado' });
      recargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeDeError(err) });
    }
  }

  async function ajustarStock(producto) {
    const valor = prompt(`Nuevo stock para ${producto.nombre}`, producto.stock);
    if (valor === null || valor === '' || Number.isNaN(Number(valor))) return;
    try {
      await productosApi.actualizar(producto.id, { stock: Number(valor) });
      recargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeDeError(err) });
    }
  }

  return (
    <section>
      <div className="encabezado">
        <h2>Productos</h2>
        {puedeEditar && (
          <button onClick={() => setMostrarForm(!mostrarForm)}>{mostrarForm ? 'Cerrar' : 'Nuevo producto'}</button>
        )}
      </div>

      {mostrarForm && (
        <form className="tarjeta rejilla" onSubmit={crear}>
          <input name="codigo" placeholder="Código" value={form.codigo} onChange={cambiar} required />
          <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar} required />
          <input name="categoria" placeholder="Categoría" value={form.categoria} onChange={cambiar} required />
          <input name="precio" type="number" min="0" placeholder="Precio" value={form.precio} onChange={cambiar} required />
          <input name="stock" type="number" min="0" placeholder="Stock" value={form.stock} onChange={cambiar} required />
          <input name="stockMinimo" type="number" min="0" placeholder="Stock mínimo" value={form.stockMinimo} onChange={cambiar} />
          <button>Guardar</button>
        </form>
      )}

      <form
        className="buscador"
        onSubmit={(e) => {
          e.preventDefault();
          setBuscar(texto.trim());
        }}
      >
        <input placeholder="Buscar por nombre, código o categoría" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <button className="secundario">Buscar</button>
      </form>

      <Mensaje tipo={aviso.tipo}>{aviso.texto}</Mensaje>
      <Mensaje>{error}</Mensaje>
      {cargando && <p className="sutil">Cargando…</p>}

      {productos && (
        <table>
          <thead>
            <tr>
              <th>Código</th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th>
              {puedeEditar && <th></th>}
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id} className={p.activo ? '' : 'inactivo'}>
                <td>{p.codigo}</td>
                <td>{p.nombre}</td>
                <td>{p.categoria}</td>
                <td>{pesos(p.precio)}</td>
                <td className={p.stock <= p.stockMinimo ? 'alerta' : ''}>
                  {p.stock} {p.stock <= p.stockMinimo && <span className="badge estado-cancelado">bajo</span>}
                </td>
                {puedeEditar && (
                  <td>
                    <button className="enlace" onClick={() => ajustarStock(p)}>Ajustar stock</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

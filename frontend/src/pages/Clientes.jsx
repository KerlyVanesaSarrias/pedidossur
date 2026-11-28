import { useState } from 'react';
import { mensajeDeError } from '../api/http.js';
import { clientesApi } from '../api/servicios.js';
import { Mensaje } from '../components/comunes.jsx';
import { useApi } from '../hooks/useApi.js';

const VACIO = { documento: '', nombre: '', contacto: '', telefono: '', direccion: '', municipio: 'Neiva' };

export default function Clientes() {
  const { datos: clientes, cargando, error, setDatos } = useApi(clientesApi.listar);
  const [form, setForm] = useState(VACIO);
  const [aviso, setAviso] = useState({ tipo: 'ok', texto: '' });

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function guardar(e) {
    e.preventDefault();
    try {
      const nuevo = await clientesApi.crear(form);
      // En vez de pedir la lista otra vez, agrego el cliente nuevo al estado local
      setDatos([...clientes, nuevo].sort((a, b) => a.nombre.localeCompare(b.nombre)));
      setForm(VACIO);
      setAviso({ tipo: 'ok', texto: `Cliente ${nuevo.nombre} registrado` });
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeDeError(err) });
    }
  }

  return (
    <section>
      <h2>Clientes</h2>
      <form className="tarjeta rejilla" onSubmit={guardar}>
        <input name="documento" placeholder="NIT o cédula" value={form.documento} onChange={cambiar} required />
        <input name="nombre" placeholder="Nombre del negocio" value={form.nombre} onChange={cambiar} required />
        <input name="contacto" placeholder="Persona de contacto" value={form.contacto} onChange={cambiar} required />
        <input name="telefono" placeholder="Teléfono" value={form.telefono} onChange={cambiar} required />
        <input name="direccion" placeholder="Dirección" value={form.direccion} onChange={cambiar} required />
        <input name="municipio" placeholder="Municipio" value={form.municipio} onChange={cambiar} required />
        <button>Registrar cliente</button>
      </form>
      <Mensaje tipo={aviso.tipo}>{aviso.texto}</Mensaje>
      <Mensaje>{error}</Mensaje>
      {cargando && <p className="sutil">Cargando…</p>}
      {clientes && (
        <table>
          <thead>
            <tr><th>Documento</th><th>Negocio</th><th>Contacto</th><th>Teléfono</th><th>Dirección</th><th>Municipio</th></tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id}>
                <td>{c.documento}</td>
                <td>{c.nombre}</td>
                <td>{c.contacto}</td>
                <td>{c.telefono}</td>
                <td>{c.direccion}</td>
                <td>{c.municipio}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

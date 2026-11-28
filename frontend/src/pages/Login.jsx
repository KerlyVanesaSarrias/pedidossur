import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../api/http.js';
import { Mensaje } from '../components/comunes.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { usuario, login } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();

  // useState: cada campo del formulario y el estado del envío
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  if (usuario) return <Navigate to="/" replace />;

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    setError('');
    try {
      await login(correo, clave);
      // Vuelve a la página que intentaba abrir antes de que le pidieran iniciar sesión
      navegar(ubicacion.state?.desde ?? '/', { replace: true });
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login">
      <form className="tarjeta" onSubmit={enviar}>
        <h1>PedidosSur</h1>
        <p className="sutil">Distribuidora Surcolombiana de Alimentos</p>
        <label>
          Correo
          <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required autoFocus />
        </label>
        <label>
          Contraseña
          <input type="password" value={clave} onChange={(e) => setClave(e.target.value)} required minLength={6} />
        </label>
        <Mensaje>{error}</Mensaje>
        <button disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
        <p className="sutil pequeno">
          Usuarios de prueba: gerente@, vendedor@ y bodega@pedidossur.co · clave Sur2026*
        </p>
      </form>
    </div>
  );
}

import { createContext, useContext, useState } from 'react';
import { authApi } from '../api/servicios.js';

const AuthContext = createContext(null);

/** Guarda quién inició sesión y lo comparte con cualquier componente sin pasar props. */
export function AuthProvider({ children }) {
  // El valor inicial se lee de localStorage para no perder la sesión al recargar
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('ps_usuario');
    return guardado ? JSON.parse(guardado) : null;
  });

  async function login(correo, clave) {
    const { token, usuario } = await authApi.login(correo, clave);
    localStorage.setItem('ps_token', token);
    localStorage.setItem('ps_usuario', JSON.stringify(usuario));
    setUsuario(usuario);
  }

  function logout() {
    localStorage.removeItem('ps_token');
    localStorage.removeItem('ps_usuario');
    setUsuario(null);
  }

  /** true si el usuario tiene alguno de los roles indicados */
  const tieneRol = (...roles) => !!usuario && roles.includes(usuario.rol);

  return <AuthContext.Provider value={{ usuario, login, logout, tieneRol }}>{children}</AuthContext.Provider>;
}

/** Atajo para consumir el contexto: const { usuario } = useAuth(); */
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}

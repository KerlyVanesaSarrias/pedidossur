import axios from 'axios';

/** Instancia de Axios con la URL base de la API. Todas las peticiones salen de aquí. */
const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3100/api',
  timeout: 10000,
});

// Antes de cada petición se agrega el token guardado al iniciar sesión
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('ps_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si la API responde 401 (token vencido), se limpia la sesión y se vuelve al login
http.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.endsWith('/auth/login')) {
      localStorage.removeItem('ps_token');
      localStorage.removeItem('ps_usuario');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  },
);

/** Saca un mensaje legible de un error de Axios. */
export function mensajeDeError(error) {
  const msg = error.response?.data?.message;
  if (Array.isArray(msg)) return msg.join('. ');
  return msg ?? 'No se pudo conectar con el servidor';
}

export default http;

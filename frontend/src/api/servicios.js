import http from './http.js';

// Cada función corresponde a un endpoint documentado en Swagger (/api/docs)

export const authApi = {
  login: (correo, clave) => http.post('/auth/login', { correo, clave }).then((r) => r.data),
};

export const productosApi = {
  listar: (buscar) => http.get('/productos', { params: buscar ? { buscar } : {} }).then((r) => r.data),
  crear: (datos) => http.post('/productos', datos).then((r) => r.data),
  actualizar: (id, datos) => http.patch(`/productos/${id}`, datos).then((r) => r.data),
};

export const clientesApi = {
  listar: () => http.get('/clientes').then((r) => r.data),
  crear: (datos) => http.post('/clientes', datos).then((r) => r.data),
};

export const pedidosApi = {
  listar: (estado) => http.get('/pedidos', { params: estado ? { estado } : {} }).then((r) => r.data),
  obtener: (id) => http.get(`/pedidos/${id}`).then((r) => r.data),
  crear: (pedido) => http.post('/pedidos', pedido).then((r) => r.data),
  cambiarEstado: (id, estado) => http.patch(`/pedidos/${id}/estado`, { estado }).then((r) => r.data),
};

export const reportesApi = {
  resumen: () => http.get('/reportes/resumen').then((r) => r.data),
};

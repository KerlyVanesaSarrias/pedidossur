export const pesos = (valor) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);

export const fecha = (iso) =>
  new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });

export function EstadoBadge({ estado }) {
  return <span className={`badge estado-${estado.toLowerCase()}`}>{estado.toLowerCase()}</span>;
}

export function Mensaje({ tipo = 'error', children }) {
  if (!children) return null;
  return <p className={`mensaje ${tipo}`}>{children}</p>;
}

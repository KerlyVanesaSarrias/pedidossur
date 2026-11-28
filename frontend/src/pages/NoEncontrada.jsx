import { Link } from 'react-router-dom';

export default function NoEncontrada() {
  return (
    <div className="login">
      <div className="tarjeta">
        <h2>Página no encontrada</h2>
        <p className="sutil">La dirección que escribiste no existe en PedidosSur.</p>
        <Link to="/">Ir al inicio</Link>
      </div>
    </div>
  );
}

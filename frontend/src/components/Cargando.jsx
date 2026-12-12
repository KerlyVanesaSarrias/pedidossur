/** Lo que se ve un instante mientras se descarga el código de una pantalla. */
export default function Cargando() {
  return (
    <div className="cargando" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>Cargando…</span>
    </div>
  );
}

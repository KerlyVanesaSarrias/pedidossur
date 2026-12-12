import Modal from './Modal.jsx';

/**
 * Confirmación con la ventana propia del sistema, en lugar de confirm() del navegador (issue #15).
 * Si la acción es peligrosa, el foco empieza en "Volver" para que un Enter no la ejecute por error.
 */
export default function Confirmar({ titulo, children, textoAccion, peligro = false, onConfirmar, onCerrar }) {
  return (
    <Modal titulo={titulo} onCerrar={onCerrar} ancho={420}>
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--mid)' }}>{children}</p>
      <div className="acciones-confirmar">
        <button type="button" className="btn" onClick={onCerrar} autoFocus={peligro}>
          Volver
        </button>
        <button type="button" className={`btn ${peligro ? 'peligro' : 'pri'}`} onClick={onConfirmar} autoFocus={!peligro}>
          {textoAccion}
        </button>
      </div>
    </Modal>
  );
}

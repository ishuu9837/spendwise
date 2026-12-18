import { useEffect, useRef } from 'react';
import { ChartNoAxesCombined, X } from 'lucide-react';
export function Brand() {
  return (
    <strong className="brand">
      <i>
        <ChartNoAxesCombined size={22} />
      </i>
      SpendWise
    </strong>
  );
}
export function Feedback({ error, reload }) {
  return error ? (
    <p role="alert">
      {error}{' '}
      <button className="link" onClick={reload}>
        Retry
      </button>
    </p>
  ) : (
    <p role="status">Loading…</p>
  );
}
export function Modal({ title, close, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-labelledby="modal-title"
    >
      <div className="row">
        <h2 id="modal-title">{title}</h2>
        <button className="icon" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}

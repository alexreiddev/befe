import React from 'react';
import { useApp } from '../AppContext.jsx';

export default function Modal() {
  const { state, closeModal } = useApp();
  const modal = state.modal;
  if (!modal) return null;

  return (
    <div className="modal-backdrop" onClick={modal.dismissible !== false ? closeModal : undefined}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {modal.icon && <div className="modal-icon">{modal.icon}</div>}
        {modal.title && <h2 className="modal-title">{modal.title}</h2>}
        {modal.message && <p className="modal-message">{modal.message}</p>}
        {modal.content && <div className="modal-custom">{modal.content}</div>}
        <div className="modal-actions">
          {modal.actions?.map((action, i) => (
            <button
              key={i}
              className={`btn no-select ${action.variant || 'btn-secondary'}`}
              onClick={() => { action.onPress?.(); if (action.close !== false) closeModal(); }}
            >
              {action.label}
            </button>
          ))}
          {!modal.actions && (
            <button className="btn btn-primary no-select" onClick={closeModal}>OK</button>
          )}
        </div>
      </div>
    </div>
  );
}

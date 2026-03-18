import React from 'react';
import { useApp } from '../AppContext.jsx';

export default function Toast() {
  const { state } = useApp();
  const toast = state.toast;
  if (!toast) return null;

  return (
    <div className={`toast toast-${toast.type || 'info'}`}>
      {toast.message}
    </div>
  );
}

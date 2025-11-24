'use client';

import { useState, useEffect } from 'react';
import './Toast.module.css';

/**
 * Toast Component - Displays temporary notification messages from custom events
 * Auto-dismisses after 4s, supports error and success types with icons
 * @returns {JSX.Element} Toast notification container
 */
export const Toast = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleToast = (event) => {
      const { message, type } = event.detail;
      const id = Date.now();
      const newToast = { id, message, type };

      setToasts((prev) => [...prev, newToast]);

      // Auto-remove after 4 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    };

    window.addEventListener('showToast', handleToast);
    return () => window.removeEventListener('showToast', handleToast);
  }, []);

  return (
    <div className="toast-container" role="alert" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          {toast.type === 'error' && '⚠️ '}
          {toast.type === 'success' && '✓ '}
          {toast.message}
        </div>
      ))}
    </div>
  );
};

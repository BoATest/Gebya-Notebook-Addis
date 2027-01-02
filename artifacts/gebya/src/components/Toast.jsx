import { useState, useEffect, useCallback } from 'react';

let toastListeners = [];
let activeToast = null;

export function fireToast(message, duration = 2500, onUndo = null, undoLabel = 'Undo') {
  // Only one confirmation is shown at a time. A newer toast replaces the
  // previous one so stacked messages can never obscure the page or Undo.
  activeToast = {
    message,
    id: Date.now() + crypto.randomUUID(),
    duration,
    onUndo,
    undoLabel,
  };
  toastListeners.forEach((fn) => fn(activeToast));
}

export function ToastContainer() {
  const [toast, setToast] = useState(activeToast);

  useEffect(() => {
    const listener = (next) => setToast(next);
    toastListeners.push(listener);
    setToast(activeToast);
    return () => {
      toastListeners = toastListeners.filter((l) => l !== listener);
    };
  }, []);

  const dismiss = useCallback((id) => {
    if (activeToast?.id === id) activeToast = null;
    setToast((current) => (current?.id === id ? null : current));
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => dismiss(toast.id), toast.duration || 2500);
    return () => clearTimeout(timer);
  }, [toast, dismiss]);

  if (!toast) return null;

  return (
    // bottom-24 (96px) sits ABOVE the action bar (~52px) and bottom nav (60px)
    // in both fullscreen and inline variants, so the Undo button is always
    // tappable, not occluded by the workspace's sticky bottom CTA.
    <div className="fixed bottom-24 left-0 right-0 flex justify-center px-4 z-[100]" style={{ pointerEvents: 'none' }}>
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="flex items-center gap-2 px-3 py-2.5 text-sm font-bold text-white animate-slide-up"
        style={{
          background: 'rgba(27,67,50,0.95)',
          maxWidth: '380px',
          width: '100%',
          pointerEvents: 'auto',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          minHeight: '48px',
        }}
      >
        <span className="flex-1 text-center font-sans" style={{ fontSize: '13px', lineHeight: 1.3 }}>{toast.message}</span>
        {toast.onUndo && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); toast.onUndo(); dismiss(toast.id); }}
            className="flex-shrink-0 press-scale font-sans font-black"
            style={{
              background: 'var(--color-bg-white)',
              color: 'var(--color-success-text, #166534)',
              minHeight: '44px',
              minWidth: '76px',
              padding: '0 14px',
              fontSize: '13px',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 1px 0 rgba(0,0,0,0.08)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
            }}
            aria-label={toast.undoLabel || 'Undo'}
          >
            ↶ {toast.undoLabel || 'Undo'}
          </button>
        )}
      </div>
    </div>
  );
}

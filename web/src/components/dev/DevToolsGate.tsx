import React, { Suspense, useEffect, useState } from 'react';

const ENABLE_DEV_TOOLS =
  import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEV_TOOLS === 'true';

const LazyDevArchitectureInspector = ENABLE_DEV_TOOLS
  ? React.lazy(() => import('./DevArchitectureInspector'))
  : null;

/**
 * Keyboard-triggered (Ctrl+Shift+D / Cmd+Shift+D) dev-only overlay gate.
 * Strictly gated behind import.meta.env.DEV && VITE_ENABLE_DEV_TOOLS === 'true'
 * so Vite dead-code eliminates DevArchitectureInspector from production builds.
 */
export function DevToolsGate() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ENABLE_DEV_TOOLS) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'd') {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!ENABLE_DEV_TOOLS || !LazyDevArchitectureInspector) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <LazyDevArchitectureInspector open={open} onClose={() => setOpen(false)} />
    </Suspense>
  );
}

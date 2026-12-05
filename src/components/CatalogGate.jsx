import { useEffect, useState } from 'react';
import { loadCatalog } from '../data/catalog';

/**
 * Loads the catalog from the API, then renders its children.
 * Shows a short loading line, or an error with a retry button.
 */
export default function CatalogGate({ children }) {
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    loadCatalog({ signal: controller.signal }).then(
      () => setStatus('ready'),
      (error) => {
        if (controller.signal.aborted) return; // StrictMode's first run, or unmounted
        console.error(error);
        setStatus('error');
      },
    );
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setStatus('loading');
    setAttempt((n) => n + 1);
  }

  if (status === 'ready') return children;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-[16px] px-[20px] text-center">
      {status === 'loading' ? (
        <p role="status" className="text-[16px] font-medium text-muted">
          Loading your system…
        </p>
      ) : (
        <>
          <p role="alert" className="text-[16px] font-medium text-ink-soft">
            We couldn’t load the products. Check that the API is running, then try again.
          </p>
          <button
            type="button"
            onClick={retry}
            className="cursor-pointer rounded-[4px] bg-brand px-[24px] py-[10px] font-button text-[16px] font-bold text-white hover:bg-brand/90"
          >
            Try again
          </button>
        </>
      )}
    </main>
  );
}

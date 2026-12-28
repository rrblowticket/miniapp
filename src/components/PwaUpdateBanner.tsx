import { RefreshCw, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export function PwaUpdateBanner() {
  const [waitingRegistration, setWaitingRegistration] =
    useState<ServiceWorkerRegistration | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onUpdate = (e: Event) => {
      const reg = (e as CustomEvent<ServiceWorkerRegistration>).detail;
      if (reg) {
        setWaitingRegistration(reg);
        setDismissed(false);
      }
    };
    window.addEventListener('sw:update-available', onUpdate);
    return () => window.removeEventListener('sw:update-available', onUpdate);
  }, []);

  if (!waitingRegistration || dismissed) return null;

  const handleApplyUpdate = () => {
    waitingRegistration.waiting?.postMessage({ type: 'SKIP_WAITING' });
    navigator.serviceWorker.addEventListener(
      'controllerchange',
      () => window.location.reload(),
      { once: true }
    );
  };

  return (
    <div
      role="status"
      className="fixed bottom-20 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-[#0EA5E9]/50 bg-[#0E263D] p-3.5 shadow-2xl lg:bottom-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
          <div className="text-xs leading-relaxed text-slate-200">
            <p className="font-bold text-white">Nova versão disponível</p>
            <p className="text-slate-300">
              Seus favoritos, checklists e anotações serão mantidos.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Fechar aviso"
          className="text-slate-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={handleApplyUpdate}
          className="rounded-lg bg-[#0EA5E9] px-3.5 py-1.5 text-xs font-bold text-[#091D30] hover:bg-[#38BDF8]"
        >
          Atualizar agora
        </button>
      </div>
    </div>
  );
}

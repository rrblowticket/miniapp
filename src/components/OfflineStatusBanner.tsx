import { WifiOff } from 'lucide-react';
import { useAuthAccess } from '../context/AuthAccessContext';

export function OfflineStatusBanner() {
  const { isOnline } = useAuthAccess();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-0 inset-x-0 z-50 flex items-center justify-center gap-2 bg-[#F97316] px-4 py-2 text-xs font-bold text-[#091D30] shadow-md"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>Sem conexão com a internet. Algumas validações exigem acesso online.</span>
    </div>
  );
}

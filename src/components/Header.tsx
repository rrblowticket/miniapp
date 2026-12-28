import { Snowflake, Wifi, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0B1220]/95 backdrop-blur-md pt-safe">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#131C31] border border-slate-700/80 shadow-inner">
            <Snowflake className="h-5 w-5 text-[#0EA5E9]" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-white leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-xs text-slate-400 leading-tight mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
            isOnline
              ? 'border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-400'
          }`}
          title={isOnline ? 'Pronto para uso em campo' : 'Modo offline ativo'}
        >
          {isOnline ? (
            <>
              <Wifi className="h-3 w-3" />
              <span>PWA</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3 w-3" />
              <span>Offline</span>
            </>
          )}
        </span>
      </div>
    </header>
  );
}

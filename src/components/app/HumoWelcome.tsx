import { useEffect } from 'react';
import logo from '@/assets/es-print-logo.png';
import bird from '@/assets/humo-real.webp';
import sky from '@/assets/humo-sky.webp';

/** Decorative welcome sequence, mounted only after the account is ready. */
export function HumoWelcome({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(onComplete, reduced ? 600 : 3400);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return <div className="humo-welcome absolute inset-0 z-50 grid place-items-center overflow-hidden bg-secondary text-secondary-foreground" role="status" aria-label="ES PRINT — xush kelibsiz">
    <img src={sky} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
    <div className="relative flex w-full flex-col items-center px-6">
      <div className="humo-flight mb-3 w-80 max-w-full" aria-hidden="true">
        <img src={bird} alt="" width={1254} height={1254} fetchPriority="high" className="humo-bird aspect-square w-full object-contain" />
      </div>
      <div className="humo-wordmark flex flex-col items-center">
        <img src={logo} alt="ES PRINT" width={1015} height={300} className="h-16 w-auto max-w-full rounded-lg bg-card px-4 py-3" />
        <p className="mt-4 rounded-full bg-card/90 px-4 py-1.5 text-sm font-medium text-foreground">Xush kelibsiz!</p>
      </div>
    </div>
  </div>;
}
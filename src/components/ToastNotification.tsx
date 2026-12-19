'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { spatialState } from '@/lib/spatialState';

export default function ToastNotification() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    return spatialState.subscribe('toast', () => {
      setMessage(spatialState.toastMessage);
    });
  }, []);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[130] pointer-events-none px-4"
    >
      <div className="monolith-glass-gold rounded-full px-4 py-2 flex items-center gap-2 font-mono text-[11px] font-bold tracking-wider theme-ink shadow-2xl">
        <CheckCircle2 className="w-3.5 h-3.5 theme-primary shrink-0" />
        <span>{message}</span>
      </div>
    </div>
  );
}

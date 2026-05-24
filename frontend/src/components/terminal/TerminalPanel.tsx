import { useRef } from 'react';
import { Circle } from 'lucide-react';
import { useTerminal } from '@/hooks/useTerminal';
import { cn } from '@/lib/classNames';

export function TerminalPanel({
  sessionId,
  containerId,
}: {
  sessionId?: string;
  containerId?: string;
}) {
  const terminalElementRef = useRef<HTMLDivElement>(null);
  const { status, error } = useTerminal({ sessionId, containerId, elementRef: terminalElementRef });

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border-b border-slate-800 bg-slate-950">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-slate-800 px-4">
        <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-slate-200">
          <Circle
            className={cn(
              'h-3 w-3 fill-current',
              status === 'ready' && 'text-emerald-400',
              status === 'connecting' && 'text-amber-400',
              status === 'error' && 'text-red-400',
              (status === 'idle' || status === 'disconnected') && 'text-slate-500',
            )}
          />
          Terminal
        </div>
        <span className="text-xs capitalize text-slate-400">{status}</span>
      </div>
      {error ? <div className="shrink-0 border-b border-red-500/30 bg-red-500/10 px-4 py-2 text-xs text-red-200">{error}</div> : null}
      <div ref={terminalElementRef} className="min-h-0 min-w-0 flex-1 overflow-auto p-3" />
    </section>
  );
}

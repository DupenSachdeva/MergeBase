import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Send, Wrench, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/classNames';
import { socketService } from '@/services/socket/socketService';

interface AiAssistantPanelProps {
  open: boolean;
  aiSessionId: string;
  challengeId?: string;
  sessionId?: string;
  capabilities: string[];
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export function AiAssistantPanel({
  open,
  aiSessionId,
  challengeId,
  sessionId,
  capabilities,
  onClose,
}: AiAssistantPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [connected, setConnected] = useState(false);
  const assistantMessageIdRef = useRef<string | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const canSend = useMemo(() => draft.trim().length > 0 && !streaming, [draft, streaming]);

  useEffect(() => {
    if (!open) return;

    const socket = socketService.connectAi();

    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('ai:start', () => {
      const assistantId = crypto.randomUUID();
      assistantMessageIdRef.current = assistantId;
      setStreaming(true);
      setMessages(current => [
        ...current,
        {
          id: assistantId,
          role: 'assistant',
          content: '',
        },
      ]);
    });
    socket.on('ai:token', payload => {
      const assistantId = assistantMessageIdRef.current;
      if (!assistantId || payload.aiSessionId !== aiSessionId) return;

      setMessages(current =>
        current.map(message =>
          message.id === assistantId
            ? {
                ...message,
                content: message.content + payload.token,
              }
            : message,
        ),
      );
    });
    socket.on('ai:tool', payload => {
      if (payload.aiSessionId !== aiSessionId || !payload.tool) return;

      setMessages(current => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: 'system',
          content: `Using ${payload.tool}`,
        },
      ]);
    });
    socket.on('ai:end', payload => {
      if (payload.aiSessionId !== aiSessionId) return;

      const assistantId = assistantMessageIdRef.current;
      setStreaming(false);
      assistantMessageIdRef.current = null;
      setMessages(current =>
        current.map(message =>
          message.id === assistantId && !message.content
            ? { ...message, content: payload.response }
            : message,
        ),
      );
    });
    socket.on('ai:error', payload => {
      if (payload.aiSessionId && payload.aiSessionId !== aiSessionId) return;

      const assistantId = assistantMessageIdRef.current;
      setStreaming(false);
      assistantMessageIdRef.current = null;
      setMessages(current => {
        if (assistantId) {
          return current.map(message =>
            message.id === assistantId
              ? {
                  ...message,
                  content: payload.message,
                }
              : message,
          );
        }

        return [
          ...current,
          {
            id: crypto.randomUUID(),
            role: 'system',
            content: payload.message,
          },
        ];
      });
    });

    if (socket.connected) {
      setConnected(true);
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('ai:start');
      socket.off('ai:token');
      socket.off('ai:tool');
      socket.off('ai:end');
      socket.off('ai:error');
    };
  }, [aiSessionId, open]);

  useEffect(() => {
    viewportRef.current?.scrollTo({
      top: viewportRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const userMessage = draft.trim();
    if (!userMessage || streaming) return;

    const socket = socketService.connectAi();
    setMessages(current => [
      ...current,
      {
        id: crypto.randomUUID(),
        role: 'user',
        content: userMessage,
      },
    ]);
    setDraft('');

    socket.emit('ai:message', {
      aiSessionId,
      userMessage,
      capabilities,
      challengeId,
      sessionId,
    });
  }

  if (!open) {
    return null;
  }

  return (
    <aside className="flex min-h-0 w-full flex-col border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 max-lg:h-[420px] lg:w-[360px] lg:border-l lg:border-t-0">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
        <div className="flex min-w-0 items-center gap-2">
          <Bot className="h-4 w-4 text-emerald-500" />
          <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">Ask AI</h2>
          {streaming ? <Spinner className="h-3.5 w-3.5" /> : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100"
          aria-label="Close AI panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div ref={viewportRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="rounded-md border border-dashed border-slate-300 p-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
            Ask about this challenge, your Git state, or what to try next.
          </div>
        ) : null}

        {messages.map(message => (
          <div
            key={message.id}
            className={cn(
              'max-w-[92%] whitespace-pre-wrap rounded-md px-3 py-2 text-sm leading-6',
              message.role === 'user' &&
                'ml-auto bg-emerald-500 text-slate-950',
              message.role === 'assistant' &&
                'bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-slate-100',
              message.role === 'system' &&
                'flex items-center gap-2 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200',
            )}
          >
            {message.role === 'system' ? <Wrench className="h-3.5 w-3.5 shrink-0" /> : null}
            <span>{message.content || 'Thinking...'}</span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex shrink-0 gap-2 border-t border-slate-200 p-3 dark:border-slate-800">
        <input
          value={draft}
          onChange={event => setDraft(event.target.value)}
          disabled={!connected && streaming}
          placeholder="Ask AI"
          className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-70 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <Button type="submit" disabled={!canSend} className="h-10 w-10 px-0" aria-label="Send AI message">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </aside>
  );
}

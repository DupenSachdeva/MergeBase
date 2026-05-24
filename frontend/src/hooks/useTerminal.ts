import { RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { FitAddon } from '@xterm/addon-fit';
import { Terminal } from '@xterm/xterm';
import { socketService, TerminalSocket } from '@/services/socket/socketService';

interface UseTerminalOptions {
  sessionId?: string;
  containerId?: string;
  elementRef: RefObject<HTMLDivElement>;
}

export function useTerminal({ sessionId, containerId, elementRef }: UseTerminalOptions) {
  const terminalRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const socketRef = useRef<TerminalSocket | null>(null);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'ready' | 'disconnected' | 'error'>(
    'idle',
  );
  const [error, setError] = useState<string | null>(null);

  const resizeTerminal = useCallback(() => {
    const terminal = terminalRef.current;
    const fitAddon = fitAddonRef.current;
    if (!terminal || !fitAddon || !sessionId) return;

    fitAddon.fit();
    socketRef.current?.emit('terminal:resize', {
      sessionId,
      cols: terminal.cols,
      rows: terminal.rows,
    });
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId || !elementRef.current) return;

    setStatus('connecting');
    setError(null);

    const terminal = new Terminal({
      cursorBlink: true,
      convertEol: true,
      scrollback: 5000,
      fontFamily: 'JetBrains Mono, Consolas, "SFMono-Regular", monospace',
      fontSize: 13,
      theme: {
        background: '#020617',
        foreground: '#dbeafe',
        cursor: '#22c55e',
        selectionBackground: '#334155',
      },
    });
    const fitAddon = new FitAddon();
    terminal.loadAddon(fitAddon);
    terminal.open(elementRef.current);
    terminal.writeln('MergeBase sandbox is starting...');

    terminalRef.current = terminal;
    fitAddonRef.current = fitAddon;

    const socket = socketService.connectTerminal();
    socketRef.current = socket;

    const dataDisposable = terminal.onData((input) => {
      socket.emit('terminal:input', { sessionId, input });
    });

    socket.on('connect', () => {
      setStatus('connecting');
      socket.emit('terminal:connect', { sessionId, containerId });
    });
    socket.on('disconnect', () => setStatus('disconnected'));
    socket.on('connect_error', (err) => {
      setStatus('error');
      setError(err.message);
    });
    socket.on('terminal:ready', () => {
      setStatus('ready');
      terminal.writeln('\r\nSandbox ready.\r\n');
      resizeTerminal();
    });
    socket.on('terminal:output', (payload) => {
      if (payload.sessionId === sessionId) {
        terminal.write(payload.data);
      }
    });
    socket.on('terminal:error', (payload) => {
      if (payload.sessionId === sessionId) {
        setStatus('error');
        setError(payload.error);
        terminal.writeln(`\r\nError: ${payload.error}\r\n`);
      }
    });
    socket.on('terminal:exit', (payload) => {
      if (payload.sessionId === sessionId) {
        setStatus('disconnected');
        terminal.writeln('\r\nTerminal session exited.\r\n');
      }
    });

    window.addEventListener('resize', resizeTerminal);
    const resizeObserver = new ResizeObserver(() => {
      resizeTerminal();
    });
    resizeObserver.observe(elementRef.current);
    window.setTimeout(resizeTerminal, 50);

    return () => {
      socket.emit('terminal:disconnect', { sessionId });
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('terminal:ready');
      socket.off('terminal:output');
      socket.off('terminal:error');
      socket.off('terminal:exit');
      socketService.disconnectTerminal();
      window.removeEventListener('resize', resizeTerminal);
      resizeObserver.disconnect();
      dataDisposable.dispose();
      terminal.dispose();
      terminalRef.current = null;
      fitAddonRef.current = null;
      socketRef.current = null;
    };
  }, [containerId, elementRef, resizeTerminal, sessionId]);

  return {
    status,
    error,
    resizeTerminal,
  };
}

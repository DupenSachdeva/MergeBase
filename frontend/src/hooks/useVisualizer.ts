import { useCallback, useEffect, useRef, useState } from 'react';
import { visualizerApi } from '@/services/api/visualizerApi';
import { getErrorMessage } from '@/lib/errors';
import { GitVisualization } from '@/types/api';

export function useVisualizer(sessionId?: string, initialData?: GitVisualization) {
  const [visualization, setVisualization] = useState<GitVisualization | null>(initialData ?? null);
  const [loading, setLoading] = useState(Boolean(sessionId) && !initialData);
  const [error, setError] = useState<string | null>(null);
  const fetchedSessionRef = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    if (!sessionId) return;
    setError(null);
    setLoading(true);
    try {
      const data = await visualizerApi.getGitGraph(sessionId);
      setVisualization(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to refresh Git graph'));
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    setVisualization(initialData ?? null);
    setLoading(Boolean(sessionId) && !initialData);
  }, [initialData, sessionId]);

  useEffect(() => {
    if (!sessionId) return;
    if (initialData || fetchedSessionRef.current === sessionId) return;

    fetchedSessionRef.current = sessionId;
    void refresh();
  }, [initialData, refresh, sessionId]);

  return {
    visualization,
    loading,
    error,
    refresh,
  };
}

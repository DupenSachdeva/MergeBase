import { useCallback, useEffect, useMemo, useState } from 'react';
import { challengeApi } from '@/services/api/challengeApi';
import { getErrorMessage } from '@/lib/errors';
import { Challenge } from '@/types/api';

export function useChallenges() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [query, setQuery] = useState('');
  const [capability, setCapability] = useState('Git');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadChallenges = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await challengeApi.list();
      setChallenges(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load challenges'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadChallenges();
  }, [loadChallenges]);

  const filteredChallenges = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return challenges.filter((challenge) => {
      const matchesQuery =
        !normalizedQuery ||
        challenge.title.toLowerCase().includes(normalizedQuery) ||
        challenge.description.toLowerCase().includes(normalizedQuery);
      const matchesCapability =
        !capability ||
        challenge.capabilities.some((item) => item.toLowerCase() === capability.toLowerCase());
      return matchesQuery && matchesCapability;
    });
  }, [capability, challenges, query]);

  return {
    challenges,
    filteredChallenges,
    query,
    setQuery,
    capability,
    setCapability,
    loading,
    error,
    reload: loadChallenges,
  };
}

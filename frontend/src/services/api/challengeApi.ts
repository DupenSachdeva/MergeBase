import { apiClient } from './httpClient';
import {
  Challenge,
  ChallengeSession,
  StartChallengeResponse,
  SubmitChallengeResponse,
} from '@/types/api';

export const challengeApi = {
  list: async () => {
    const response = await apiClient.get<Challenge[]>('/challenges');
    return response.data;
  },
  get: async (id: string) => {
    const response = await apiClient.get<Challenge>(`/challenges/${id}`);
    return response.data;
  },
  start: async (challengeId: string) => {
    const response = await apiClient.post<StartChallengeResponse>('/orchestrators/challenges/start', {
      challengeId,
    });
    return response.data;
  },
  getSession: async (sessionId: string) => {
    const response = await apiClient.get<ChallengeSession>(`/sessions/${sessionId}`);
    return response.data;
  },
  submit: async (sessionId: string) => {
    const response = await apiClient.post<SubmitChallengeResponse>(
      `/orchestrators/challenges/submit/${sessionId}`,
    );
    return response.data;
  },
};

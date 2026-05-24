import { apiClient } from './httpClient';
import { GitVisualization } from '@/types/api';

export const visualizerApi = {
  getGitGraph: async (sessionId: string) => {
    const response = await apiClient.get<GitVisualization>(`/visualizer/git/${sessionId}`);
    return response.data;
  },
};

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Evaluation } from '@/types/api';

interface EvaluationState {
  evaluationsBySessionId: Record<string, Evaluation>;
  setEvaluation: (evaluation: Evaluation) => void;
}

export const useEvaluationStore = create<EvaluationState>()(
  persist(
    (set) => ({
      evaluationsBySessionId: {},
      setEvaluation: (evaluation) =>
        set((state) => ({
          evaluationsBySessionId: {
            ...state.evaluationsBySessionId,
            [evaluation.sessionId]: evaluation,
          },
        })),
    }),
    { name: 'mergebase.evaluations' },
  ),
);

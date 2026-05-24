export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD' | string;

export interface ApiErrorResponse {
  statusCode: number;
  message: string | string[];
  timestamp?: string;
  path?: string;
}

export interface User {
  id: string;
  email: string;
  username: string;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  capabilities: string[];
  starterConfig?: Record<string, unknown>;
  evaluationRules?: Record<string, unknown>;
  createdAt: string;
}

export type SessionStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | string;

export interface ChallengeSession {
  id: string;
  userId: string;
  challengeId: string;
  containerId?: string;
  status: SessionStatus;
  startedAt: string;
  challenge?: Challenge;
}

export interface GitNode {
  id: string;
  label: string;
  sha: string;
  type: string;
}

export interface GitEdge {
  from: string;
  to: string;
}

export interface GitRef {
  name: string;
  sha: string;
  type: 'branch' | 'HEAD' | string;
}

export interface GitVisualization {
  nodes: GitNode[];
  edges: GitEdge[];
  refs: GitRef[];
}

export interface StartChallengeResponse {
  session: ChallengeSession;
  visualization: GitVisualization;
  terminal: {
    url: string;
    events: string[];
  };
}

export interface Evaluation {
  id: string;
  sessionId: string;
  success: boolean;
  score: number;
  feedback: string[];
  evaluatedAt: string;
}

export interface SubmitChallengeResponse {
  evaluation: Evaluation;
}

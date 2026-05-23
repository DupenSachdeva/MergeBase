export const DOCKER_TIMEOUT_MS = 30000;
export const PTY_TIMEOUT_MS = 60000;
export const DB_TIMEOUT_MS = 10000;

export enum ChallengeCapability {
  GIT = 'GIT',
  DEVOPS = 'DEVOPS',
  PRODUCTION_DEBUG = 'PRODUCTION_DEBUG',
  SYSTEM_DESIGN = 'SYSTEM_DESIGN',
  AI_AGENTIC = 'AI_AGENTIC',
}

export enum SessionStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
  EXPERT = 'EXPERT',
}

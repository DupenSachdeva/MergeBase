export interface EvaluationResult {
  success: boolean;
  score: number;
  feedback: string[];
  details: any;
}

export interface IEvaluationProvider {
  evaluate(containerId: string, rules: any): Promise<EvaluationResult>;
  getCapabilities(): string[];
}

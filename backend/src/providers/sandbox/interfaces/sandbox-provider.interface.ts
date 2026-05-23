export interface SandboxState {
  containerId: string;
  status: string;
  createdAt: Date;
  metadata: any;
}

export interface ISandboxProvider {
  createSandbox(sessionId: string, config: any): Promise<SandboxState>;
  destroySandbox(sessionId: string, containerId: string): Promise<void>;
  getState(containerId: string): Promise<SandboxState>;
  healthCheck(containerId: string): Promise<boolean>;
  getCapabilities(): string[];
}

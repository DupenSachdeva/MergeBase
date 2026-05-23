export interface VisualizationNode {
  id: string;
  label: string;
  sha: string;
  type: 'commit';
}

export interface VisualizationEdge {
  from: string;
  to: string;
}

export interface VisualizationRef {
  name: string;
  sha: string;
  type: 'branch' | 'tag' | 'HEAD';
}

export interface Visualization {
  nodes: VisualizationNode[];
  edges: VisualizationEdge[];
  refs: VisualizationRef[];
}

export interface IVisualizerProvider {
  generateVisualization(containerId: string): Promise<Visualization>;
  getCapabilities(): string[];
}

import { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import ReactFlow, { Background, Controls, Edge, MiniMap, Node, Position } from 'reactflow';
import { GitVisualization } from '@/types/api';
import { Button } from '@/components/ui/Button';

function toFlow(data: GitVisualization | null): { nodes: Node[]; edges: Edge[] } {
  if (!data) return { nodes: [], edges: [] };

  const refMap = new Map<string, string[]>();
  data.refs.forEach((ref) => {
    const refs = refMap.get(ref.sha) ?? [];
    refs.push(ref.name);
    refMap.set(ref.sha, refs);
  });

  const nodes = data.nodes.map((node, index) => ({
    id: node.id,
    position: { x: index * 190, y: index % 2 === 0 ? 40 : 150 },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    data: {
      label: (
        <div className="min-w-36">
          <div className="text-xs font-semibold text-slate-950">{node.label}</div>
          <div className="mt-1 font-mono text-[10px] text-slate-500">{node.sha.slice(0, 8)}</div>
          {refMap.get(node.sha)?.length ? (
            <div className="mt-2 flex flex-wrap gap-1">
              {refMap.get(node.sha)?.map((ref) => (
                <span key={ref} className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                  {ref}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      ),
    },
    style: {
      borderRadius: 8,
      border: '1px solid #94a3b8',
      padding: 10,
      width: 180,
    },
  }));

  const edges = data.edges.map((edge) => ({
    id: `${edge.from}-${edge.to}`,
    source: edge.from,
    target: edge.to,
    animated: true,
    style: { stroke: '#10b981' },
  }));

  return { nodes, edges };
}

export function GitVisualizer({
  visualization,
  loading,
  onRefresh,
}: {
  visualization: GitVisualization | null;
  loading: boolean;
  onRefresh?: () => void;
}) {
  const flow = useMemo(() => toFlow(visualization), [visualization]);

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-slate-50 dark:bg-slate-950">
      <div className="flex h-11 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Git Visualizer</h2>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">{loading ? 'Refreshing' : `${flow.nodes.length} commits`}</span>
          <Button
            type="button"
            variant="secondary"
            className="h-8 px-2"
            onClick={onRefresh}
            disabled={!onRefresh}
            loading={loading}
            aria-label="Refresh Git graph"
          >
            {!loading ? <RefreshCw className="h-4 w-4" /> : null}
          </Button>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <ReactFlow nodes={flow.nodes} edges={flow.edges} fitView>
          <Background />
          <Controls />
          <MiniMap pannable zoomable />
        </ReactFlow>
      </div>
    </section>
  );
}

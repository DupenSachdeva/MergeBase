import { Badge } from '@/components/ui/Badge';
import { Challenge } from '@/types/api';

export function ChallengeStatement({ challenge }: { challenge: Challenge }) {
  return (
    <aside className="h-full overflow-y-auto border-r border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap gap-2">
        <Badge>{challenge.difficulty}</Badge>
        {challenge.capabilities.map((capability) => (
          <Badge key={capability} tone="muted">
            {capability}
          </Badge>
        ))}
      </div>
      <h1 className="mt-5 text-2xl font-bold text-slate-950 dark:text-white">{challenge.title}</h1>
      <p className="mt-4 leading-7 text-slate-700 dark:text-slate-300">{challenge.description}</p>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase text-slate-500 dark:text-slate-400">
          Instructions
        </h2>
        <div className="mt-3 space-y-3 text-sm leading-6 text-slate-700 dark:text-slate-300">
          <p>Use the terminal to inspect the repository, create commits, branch, merge, or rebase as needed.</p>
          <p>Keep the repository clean before submitting. The evaluator will check branches, commits, and repository state.</p>
        </div>
      </section>

      {challenge.evaluationRules ? (
        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase text-slate-500 dark:text-slate-400">
            Evaluation Rules
          </h2>
          <pre className="mt-3 overflow-auto rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            {JSON.stringify(challenge.evaluationRules, null, 2)}
          </pre>
        </section>
      ) : null}
    </aside>
  );
}

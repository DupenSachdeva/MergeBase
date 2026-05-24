import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import { FeedbackList } from '@/components/result/FeedbackList';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useEvaluationStore } from '@/store/evaluationStore';

export function ResultPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const evaluation = useEvaluationStore((state) =>
    sessionId ? state.evaluationsBySessionId[sessionId] : undefined,
  );

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-4 py-10 lg:px-6">
        {!evaluation ? (
          <EmptyState
            title="No evaluation found"
            description="Submit a challenge first so MergeBase can show the checks for this session."
          />
        ) : (
          <>
            <div className="rounded-md border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  {evaluation.success ? (
                    <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                  ) : (
                    <XCircle className="h-10 w-10 text-red-500" />
                  )}
                  <div>
                    <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
                      {evaluation.success ? 'Challenge completed' : 'Challenge needs work'}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      Evaluated {new Date(evaluation.evaluatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="rounded-md border border-slate-200 px-5 py-3 text-center dark:border-slate-700">
                  <div className="text-3xl font-bold text-slate-950 dark:text-white">{evaluation.score}</div>
                  <div className="text-xs font-semibold uppercase text-slate-500">Score</div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="mb-3 text-sm font-semibold uppercase text-slate-500 dark:text-slate-400">
                Evaluation Feedback
              </h2>
              <FeedbackList feedback={evaluation.feedback} />
            </div>
          </>
        )}
        <div className="mt-8">
          <Link to="/">
            <Button variant="secondary">Back to challenges</Button>
          </Link>
        </div>
      </section>
    </PageShell>
  );
}

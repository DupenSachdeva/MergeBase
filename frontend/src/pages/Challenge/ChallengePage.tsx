import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Bot } from 'lucide-react';
import { AiAssistantPanel } from '@/components/ai/AiAssistantPanel';
import { ChallengeStatement } from '@/components/challenge/ChallengeStatement';
import { PageShell } from '@/components/layout/PageShell';
import { TerminalPanel } from '@/components/terminal/TerminalPanel';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Spinner } from '@/components/ui/Spinner';
import { GitVisualizer } from '@/components/visualizer/GitVisualizer';
import { useVisualizer } from '@/hooks/useVisualizer';
import { challengeApi } from '@/services/api/challengeApi';
import { useEvaluationStore } from '@/store/evaluationStore';
import { Challenge, ChallengeSession, GitVisualization, StartChallengeResponse } from '@/types/api';
import { getErrorMessage } from '@/lib/errors';

interface ChallengeBootstrap {
  challengeId: string;
  challengePromise: Promise<Challenge>;
  startPromise: Promise<StartChallengeResponse>;
}

export function ChallengePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const setEvaluation = useEvaluationStore((state) => state.setEvaluation);
  const bootstrapRef = useRef<ChallengeBootstrap | null>(null);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [session, setSession] = useState<ChallengeSession | null>(null);
  const [initialVisualization, setInitialVisualization] = useState<GitVisualization | undefined>();
  const [challengeLoading, setChallengeLoading] = useState(true);
  const [sandboxStarting, setSandboxStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { visualization, loading: graphLoading, error: graphError, refresh } = useVisualizer(
    session?.id,
    initialVisualization,
  );

  useEffect(() => {
    if (!id) return;
    const challengeId = id;

    let active = true;

    setChallenge(null);
    setSession(null);
    setInitialVisualization(undefined);
    setChallengeLoading(true);
    setSandboxStarting(true);
    setError(null);

    if (bootstrapRef.current?.challengeId !== challengeId) {
      bootstrapRef.current = {
        challengeId,
        challengePromise: challengeApi.get(challengeId),
        startPromise: challengeApi.start(challengeId),
      };
    }

    async function loadChallenge() {
      try {
        const challengeDetails = await bootstrapRef.current!.challengePromise;
        if (!active) return;
        setChallenge(challengeDetails);
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Unable to load challenge'));
        }
      } finally {
        if (active) {
          setChallengeLoading(false);
        }
      }
    }

    async function startSandbox() {
      try {
        const startResponse = await bootstrapRef.current!.startPromise;
        if (!active) return;
        setSession(startResponse.session);
        setInitialVisualization(startResponse.visualization);
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Unable to start challenge sandbox'));
        }
      } finally {
        if (active) {
          setSandboxStarting(false);
        }
      }
    }

    void loadChallenge();
    void startSandbox();

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = useCallback(async () => {
    if (!session?.id) return;

    setSubmitting(true);
    setError(null);
    try {
      const response = await challengeApi.submit(session.id);
      setEvaluation(response.evaluation);
      navigate(`/result/${session.id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to submit challenge'));
    } finally {
      setSubmitting(false);
    }
  }, [navigate, session?.id, setEvaluation]);

  return (
    <PageShell>
      {challengeLoading ? (
        <div className="grid h-[calc(100vh-65px)] grid-cols-1 lg:grid-cols-[360px_1fr]">
          <Skeleton className="m-5 h-[calc(100%-40px)]" />
          <div className="m-5 grid gap-5">
            <Skeleton className="h-80" />
            <Skeleton className="h-80" />
          </div>
        </div>
      ) : error && !challenge ? (
        <div className="mx-auto max-w-3xl px-4 py-10">
          <Alert>{error}</Alert>
        </div>
      ) : challenge ? (
        <div className="grid h-[calc(100vh-65px)] min-h-[760px] grid-cols-1 overflow-hidden lg:grid-cols-[380px_minmax(0,1fr)]">
          <ChallengeStatement challenge={challenge} />
          <div className="flex min-h-0 min-w-0 flex-col overflow-hidden lg:flex-row">
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              {error ? <Alert className="m-4">{error}</Alert> : null}
              <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                {sandboxStarting && !session ? (
                  <section className="flex min-h-0 min-w-0 flex-1 flex-col border-b border-slate-800 bg-slate-950">
                    <div className="flex h-11 items-center justify-between border-b border-slate-800 px-4">
                      <h2 className="text-sm font-semibold text-slate-200">Terminal</h2>
                      <span className="text-xs text-slate-400">starting</span>
                    </div>
                    <div className="flex min-h-0 flex-1 items-center justify-center gap-3 text-sm text-slate-300">
                      <Spinner className="h-4 w-4" />
                      Starting sandbox
                    </div>
                  </section>
                ) : (
                  <TerminalPanel sessionId={session?.id} containerId={session?.containerId} />
                )}
                {graphError ? <Alert className="m-4">{graphError}</Alert> : null}
                <GitVisualizer
                  visualization={visualization}
                  loading={graphLoading}
                  onRefresh={session?.id ? refresh : undefined}
                />
              </div>
              <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setAiOpen(true)}
                  disabled={!challenge.id}
                >
                  <Bot className="h-4 w-4" />
                  Ask AI
                </Button>
                <Button onClick={handleSubmit} loading={submitting} disabled={!session?.id}>
                  Submit solution
                </Button>
              </div>
            </div>
            <AiAssistantPanel
              open={aiOpen}
              aiSessionId={`${challenge.id}:${session?.id ?? 'pending'}`}
              challengeId={challenge.id}
              sessionId={session?.id}
              capabilities={challenge.capabilities}
              onClose={() => setAiOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}

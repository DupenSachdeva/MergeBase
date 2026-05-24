import { Search } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { ChallengeCard } from '@/components/challenge/ChallengeCard';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Alert } from '@/components/ui/Alert';
import { useChallenges } from '@/hooks/useChallenges';

const capabilities = ['Git'];

export function HomePage() {
  const { filteredChallenges, query, setQuery, capability, setCapability, loading, error } =
    useChallenges();

  return (
    <PageShell>
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-bold text-slate-950 dark:text-white">Git challenges in real sandboxes</h1>
            <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-400">
              Pick a challenge, open the terminal, inspect the repository, and submit when your Git history matches the target.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {capabilities.map((item) => (
              <button key={item} onClick={() => setCapability(item)}>
                <Badge tone={capability === item ? 'default' : 'muted'}>{item}</Badge>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
        <div className="mb-6 flex max-w-xl items-center gap-2 rounded-md border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
          <Search className="h-4 w-4 text-slate-400" />
          <Input
            className="border-0 bg-transparent px-0 focus:border-0 focus:ring-0"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search challenges"
          />
        </div>

        {error ? <Alert className="mb-5">{error}</Alert> : null}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-44" />
            ))}
          </div>
        ) : filteredChallenges.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredChallenges.map((challenge) => (
              <ChallengeCard key={challenge.id} challenge={challenge} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No challenges found"
            description="Try a different search term or confirm the backend has challenges seeded."
          />
        )}
      </section>
    </PageShell>
  );
}

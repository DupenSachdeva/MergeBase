import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Challenge } from '@/types/api';

function difficultyTone(difficulty: string) {
  if (difficulty === 'EASY') return 'success';
  if (difficulty === 'MEDIUM') return 'warning';
  if (difficulty === 'HARD') return 'danger';
  return 'muted';
}

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  return (
    <Link
      to={`/challenge/${challenge.id}`}
      className="group block rounded-md border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-panel dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-950 dark:text-white">{challenge.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
            {challenge.description}
          </p>
        </div>
        <ArrowRight className="mt-1 h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-500" />
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Badge tone={difficultyTone(challenge.difficulty)}>{challenge.difficulty}</Badge>
        {challenge.capabilities.map((capability) => (
          <Badge key={capability} tone="muted">
            {capability}
          </Badge>
        ))}
      </div>
    </Link>
  );
}

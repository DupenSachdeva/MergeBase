import { PropsWithChildren } from 'react';
import { cn } from '@/lib/classNames';

interface BadgeProps {
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'muted';
  className?: string;
}

const tones = {
  default:
    'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  success: 'border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-300',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  danger: 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300',
  muted: 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export function Badge({ children, tone = 'default', className }: PropsWithChildren<BadgeProps>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-1 text-xs font-semibold uppercase tracking-normal',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

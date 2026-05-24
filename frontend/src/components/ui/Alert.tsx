import { PropsWithChildren } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/classNames';

export function Alert({ children, className }: PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-200',
        className,
      )}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
      <div>{children}</div>
    </div>
  );
}

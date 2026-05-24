import { PropsWithChildren } from 'react';
import { Navbar } from '@/components/navbar/Navbar';

export function PageShell({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <main>{children}</main>
    </div>
  );
}

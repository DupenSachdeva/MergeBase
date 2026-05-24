import { PropsWithChildren } from 'react';
import { Link } from 'react-router-dom';

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: PropsWithChildren<{ title: string; subtitle: string; footer: { text: string; to: string; label: string } }>) {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="text-xl font-bold">
          MergeBase
        </Link>
        <div className="mt-8 rounded-md border border-slate-200 bg-white p-6 shadow-panel dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
          {footer.text}{' '}
          <Link to={footer.to} className="font-semibold text-emerald-600 dark:text-emerald-400">
            {footer.label}
          </Link>
        </p>
      </div>
    </div>
  );
}

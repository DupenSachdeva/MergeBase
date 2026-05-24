import { CheckCircle2, XCircle } from 'lucide-react';

export function FeedbackList({ feedback }: { feedback: string[] }) {
  return (
    <div className="space-y-3">
      {feedback.map((item) => {
        const passed = item.trim().startsWith('✓') || item.toLowerCase().includes('pass');
        return (
          <div
            key={item}
            className="flex items-start gap-3 rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            {passed ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-emerald-500" />
            ) : (
              <XCircle className="mt-0.5 h-5 w-5 flex-none text-red-500" />
            )}
            <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">{item}</p>
          </div>
        );
      })}
    </div>
  );
}

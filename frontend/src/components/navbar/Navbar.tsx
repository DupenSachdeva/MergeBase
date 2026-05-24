import { Link, useNavigate } from 'react-router-dom';
import { Moon, Search, Sun } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/hooks/useTheme';

export function Navbar() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 lg:px-6">
        <Link to="/" className="text-lg font-bold text-slate-950 dark:text-white">
          MergeBase
        </Link>
        <button
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          onClick={toggleTheme}
          title="Toggle theme"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <div className="ml-auto hidden w-full max-w-sm items-center gap-2 rounded-md border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900 md:flex">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            placeholder="Search MergeBase"
          />
        </div>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {user ? (
            <>
              <span className="hidden text-sm text-slate-600 dark:text-slate-300 sm:block">
                {user.username}
              </span>
              <Button variant="secondary" onClick={handleLogout}>
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate('/login')}>
                Sign in
              </Button>
              <Button onClick={() => navigate('/signup')}>Sign up</Button>
            </>
          )}
        </div>
      </div>
      <div className="border-t border-slate-200 px-4 py-2 dark:border-slate-800 md:hidden">
        <Input placeholder="Search MergeBase" />
      </div>
    </header>
  );
}

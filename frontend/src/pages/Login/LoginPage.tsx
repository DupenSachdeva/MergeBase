import { FormEvent, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthCard } from '@/components/auth/AuthCard';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    if (!email.includes('@') || password.length < 6) {
      setValidationError('Enter a valid email and a password with at least 6 characters.');
      return;
    }

    try {
      await login({ email, password });
      const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/';
      navigate(from, { replace: true });
    } catch {
      // Error is surfaced by the hook.
    }
  }

  return (
    <AuthCard
      title="Sign in"
      subtitle="Resume your sandbox and keep your Git practice moving."
      footer={{ text: 'New to MergeBase?', to: '/signup', label: 'Create an account' }}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {(validationError || error) ? <Alert>{validationError ?? error}</Alert> : null}
        <Input type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button className="w-full" loading={loading}>
          Sign in
        </Button>
      </form>
    </AuthCard>
  );
}

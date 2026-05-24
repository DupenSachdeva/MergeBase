import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthCard } from '@/components/auth/AuthCard';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';

export function SignupPage() {
  const navigate = useNavigate();
  const { signup, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    if (!email.includes('@') || username.trim().length < 3 || password.length < 8) {
      setValidationError('Use a valid email, a 3+ character username, and an 8+ character password.');
      return;
    }

    try {
      await signup({ email, username, password });
      navigate('/', { replace: true });
    } catch {
      // Error is surfaced by the hook.
    }
  }

  return (
    <AuthCard
      title="Create account"
      subtitle="Set up your MergeBase identity for protected sandboxes."
      footer={{ text: 'Already have an account?', to: '/login', label: 'Sign in' }}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {(validationError || error) ? <Alert>{validationError ?? error}</Alert> : null}
        <Input type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <Input placeholder="Username" value={username} onChange={(event) => setUsername(event.target.value)} />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button className="w-full" loading={loading}>
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}

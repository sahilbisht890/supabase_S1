import { useState, type FormEvent } from 'react';

type AuthMode = 'login' | 'signup';

type AuthFormProps = {
  mode: AuthMode;
  submitting: boolean;
  error: string | null;
  message: string | null;
  onSubmit: (values: { email: string; password: string }) => Promise<void>;
  onModeToggle: (nextMode: AuthMode) => void;
};

export function AuthForm({
  mode,
  submitting,
  error,
  message,
  onSubmit,
  onModeToggle,
}: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await onSubmit({ email: email.trim(), password });
  }

  function handleToggleMode() {
    onModeToggle(mode === 'signup' ? 'login' : 'signup');
    setPassword('');
  }

  return (
    <section className="todo-card auth-card">
      <p className="eyebrow">Supabase Auth</p>
      <h1>{mode === 'signup' ? 'Create account' : 'Welcome back'}</h1>
      <form className="auth-form" onSubmit={handleSubmit}>
        <input
          className="todo-input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={submitting}
        />
        <input
          className="todo-input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={submitting}
        />
        <button className="btn btn-primary full-width" disabled={submitting}>
          {submitting
            ? mode === 'signup'
              ? 'Creating...'
              : 'Logging in...'
            : mode === 'signup'
              ? 'Create account'
              : 'Login'}
        </button>
      </form>

      {error && <p className="status-text status-error">{error}</p>}
      {message && <p className="status-text">{message}</p>}

      <button
        type="button"
        className="btn btn-link"
        onClick={handleToggleMode}
        disabled={submitting}
      >
        {mode === 'signup'
          ? 'Already have an account? Login'
          : 'Need an account? Sign up'}
      </button>
    </section>
  );
}

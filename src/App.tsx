import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AuthForm } from './components/auth/AuthForm';
import { TodoDashboard } from './components/todos/TodoDashboard';
import type { Todo } from './types/todo';
import { supabase } from './utils/supabase';
import './app.css';

type AuthMode = 'login' | 'signup';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function loadTodos() {
    if (!session) {
      setTodos([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from('todos')
      .select('id, userId, name, deadline, priority')
      .eq('userId', session.user.id)
      .order('id', { ascending: true });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setTodos((data ?? []) as Todo[]);
    setLoading(false);
  }

  useEffect(() => {
    const setupAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setSession(session);
      setAuthLoading(false);
    };

    setupAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    loadTodos();
  }, [session]);

  async function handleAuthSubmit(values: { email: string; password: string }) {
    if (!values.email || !values.password) {
      setAuthError('Email and password are required.');
      return;
    }

    setAuthSubmitting(true);
    setAuthError(null);
    setAuthMessage(null);

    if (authMode === 'signup') {
      const { data, error } = await supabase.auth.signUp(values);
      setAuthSubmitting(false);

      if (error) {
        setAuthError(error.message);
        return;
      }

      if (!data.session) {
        setAuthMessage('Account created. Check your email for confirmation.');
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword(values);
    setAuthSubmitting(false);

    if (error) {
      setAuthError(error.message);
    }
  }

  function handleAuthModeChange(nextMode: AuthMode) {
    setAuthMode(nextMode);
    setAuthError(null);
    setAuthMessage(null);
  }

  async function handleSignOut() {
    setActionError(null);
    const { error } = await supabase.auth.signOut();
    if (error) {
      setActionError(error.message);
      return;
    }

    setTodos([]);
    setLoading(false);
  }

  async function handleAddTodo(payload: {
    name: string;
    deadline: string | null;
    priority: string | null;
  }) {
    if (!session) return false;

    setActionError(null);
    const { error } = await supabase
      .from('todos')
      .insert({ ...payload, userId: session.user.id });

    if (error) {
      setActionError(error.message);
      return false;
    }

    await loadTodos();
    return true;
  }

  async function handleUpdateTodo(
    id: number,
    payload: { name: string; deadline: string | null; priority: string | null }
  ) {
    if (!session) return false;

    setActionError(null);
    const { error } = await supabase
      .from('todos')
      .update(payload)
      .eq('id', id)
      .eq('userId', session.user.id);

    if (error) {
      setActionError(error.message);
      return false;
    }

    await loadTodos();
    return true;
  }

  async function handleDeleteTodo(id: number) {
    if (!session) return false;

    setActionError(null);
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id)
      .eq('userId', session.user.id);

    if (error) {
      setActionError(error.message);
      return false;
    }

    await loadTodos();
    return true;
  }

  if (authLoading) {
    return (
      <main className="page-shell">
        <section className="todo-card auth-card">
          <h1>Checking session...</h1>
        </section>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="page-shell">
        <AuthForm
          mode={authMode}
          submitting={authSubmitting}
          error={authError}
          message={authMessage}
          onSubmit={handleAuthSubmit}
          onModeToggle={handleAuthModeChange}
        />
      </main>
    );
  }

  return (
    <main className="page-shell">
      <TodoDashboard
        userEmail={session.user.email}
        todos={todos}
        loading={loading}
        error={error}
        actionError={actionError}
        onSignOut={handleSignOut}
        onAddTodo={handleAddTodo}
        onUpdateTodo={handleUpdateTodo}
        onDeleteTodo={handleDeleteTodo}
      />
    </main>
  );
}

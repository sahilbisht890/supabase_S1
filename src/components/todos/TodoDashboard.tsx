import { useState, type FormEvent } from 'react';
import type { Todo } from '../../types/todo';

type TodoDashboardProps = {
  userEmail?: string;
  todos: Todo[];
  loading: boolean;
  error: string | null;
  actionError: string | null;
  onSignOut: () => Promise<void>;
  onAddTodo: (payload: {
    name: string;
    deadline: string | null;
    priority: string | null;
  }) => Promise<boolean>;
  onUpdateTodo: (
    id: number,
    payload: { name: string; deadline: string | null; priority: string | null }
  ) => Promise<boolean>;
  onDeleteTodo: (id: number) => Promise<boolean>;
};

export function TodoDashboard({
  userEmail,
  todos,
  loading,
  error,
  actionError,
  onSignOut,
  onAddTodo,
  onUpdateTodo,
  onDeleteTodo,
}: TodoDashboardProps) {
  const [newTodo, setNewTodo] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editDeadline, setEditDeadline] = useState('');
  const [editPriority, setEditPriority] = useState('medium');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  async function handleAddTodo(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = newTodo.trim();
    if (!name) return;

    setAdding(true);
    const success = await onAddTodo({
      name,
      deadline: newDeadline || null,
      priority: newPriority || null,
    });
    setAdding(false);

    if (success) {
      setNewTodo('');
      setNewDeadline('');
      setNewPriority('medium');
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    await onSignOut();
    setSigningOut(false);
  }

  function startEdit(todo: Todo) {
    setEditId(todo.id);
    setEditValue(todo.name);
    setEditDeadline(todo.deadline ?? '');
    setEditPriority(todo.priority ?? 'medium');
  }

  function cancelEdit() {
    setEditId(null);
    setEditValue('');
    setEditDeadline('');
    setEditPriority('medium');
  }

  async function handleUpdateTodo(id: number) {
    const name = editValue.trim();
    if (!name) return;

    setBusyId(id);
    const success = await onUpdateTodo(id, {
      name,
      deadline: editDeadline || null,
      priority: editPriority || null,
    });
    setBusyId(null);
    if (success) {
      cancelEdit();
    }
  }

  async function handleDeleteTodo(id: number) {
    setBusyId(id);
    const success = await onDeleteTodo(id);
    setBusyId(null);

    if (success && editId === id) {
      cancelEdit();
    }
  }

  return (
    <section className="todo-card">
      <div className="card-top">
        <div>
          <p className="eyebrow">Supabase Connected</p>
          <h1>Todo Dashboard</h1>
        </div>
        <div className="user-area">
          <span className="user-chip">{userEmail}</span>
          <button
            className="btn"
            onClick={handleSignOut}
            type="button"
            disabled={signingOut}
          >
            {signingOut ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </div>

      <form className="add-form" onSubmit={handleAddTodo}>
        <div className="form-grid">
          <input
            className="todo-input"
            type="text"
            placeholder="Add a todo..."
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            disabled={adding}
          />
          <input
            className="todo-input"
            type="date"
            value={newDeadline}
            onChange={(e) => setNewDeadline(e.target.value)}
            disabled={adding}
          />
          <select
            className="todo-input"
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value)}
            disabled={adding}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <button className="btn btn-primary" type="submit" disabled={adding}>
          {adding ? 'Adding...' : 'Add Todo'}
        </button>
      </form>

      {loading && <p className="status-text">Loading todos...</p>}

      {!loading && error && (
        <p className="status-text status-error">Could not load todos: {error}</p>
      )}

      {actionError && !loading && (
        <p className="status-text status-error">Action failed: {actionError}</p>
      )}

      {!loading && !error && todos.length === 0 && (
        <div className="empty-state">
          <h2>No data present</h2>
          <p>Create your first todo using the form above.</p>
        </div>
      )}

      {!loading && !error && todos.length > 0 && (
        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo.id} className="todo-item">
              <div className="todo-main">
                <span className="todo-id">#{todo.id}</span>
                {editId === todo.id ? (
                  <div className="form-grid form-grid-inline">
                    <input
                      className="todo-input"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      disabled={busyId === todo.id}
                    />
                    <input
                      className="todo-input"
                      type="date"
                      value={editDeadline}
                      onChange={(e) => setEditDeadline(e.target.value)}
                      disabled={busyId === todo.id}
                    />
                    <select
                      className="todo-input"
                      value={editPriority}
                      onChange={(e) => setEditPriority(e.target.value)}
                      disabled={busyId === todo.id}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                ) : (
                  <div className="todo-details">
                    <span className="todo-name">{todo.name}</span>
                    <div className="todo-meta">
                      <span className="meta-pill">
                        Deadline: {todo.deadline ?? 'Not set'}
                      </span>
                      <span className="meta-pill">
                        Priority: {todo.priority ?? 'Not set'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="todo-actions">
                {editId === todo.id ? (
                  <>
                    <button
                      className="btn btn-primary"
                      type="button"
                      onClick={() => handleUpdateTodo(todo.id)}
                      disabled={busyId === todo.id}
                    >
                      {busyId === todo.id ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      className="btn"
                      type="button"
                      onClick={cancelEdit}
                      disabled={busyId === todo.id}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="btn"
                      type="button"
                      onClick={() => startEdit(todo)}
                      disabled={busyId === todo.id}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger"
                      type="button"
                      onClick={() => handleDeleteTodo(todo.id)}
                      disabled={busyId === todo.id}
                    >
                      {busyId === todo.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

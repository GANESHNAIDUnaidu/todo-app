import React, { useState, useEffect } from 'react';
import { fetchTodo, patchTodo, updateTodo, deleteTodo, patchSubtask } from '../api/todos';
import TodoForm from '../components/TodoForm';
import { useToast } from '../components/Toast';

function formatDate(d, includeTime = false) {
  if (!d) return '—';
  const opts = { month: 'long', day: 'numeric', year: 'numeric' };
  if (includeTime) { opts.hour = '2-digit'; opts.minute = '2-digit'; }
  return new Date(d).toLocaleDateString('en-US', opts);
}

function isOverdue(d) {
  if (!d) return false;
  return new Date(d) < new Date(new Date().toDateString());
}

export default function TodoDetailPage({ id, navigate }) {
  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const toast = useToast();

  async function load() {
    try {
      const data = await fetchTodo(id);
      setTodo(data);
    } catch (e) {
      toast('Todo not found', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { if (id) load(); else setLoading(false); }, [id]);

  async function handleToggle() {
    const t = await patchTodo(todo.id, { completed: !todo.completed });
    setTodo(t);
    toast(t.completed ? '✓ Marked complete' : 'Marked active');
  }

  async function handleToggleSubtask(subtask) {
    const t = await patchSubtask(todo.id, subtask.id, { completed: !subtask.completed });
    setTodo(t);
  }

  async function handleUpdate(data) {
    const t = await updateTodo(todo.id, data);
    setTodo(t);
    toast('Todo updated!');
    setEditing(false);
  }

  async function handleDelete() {
    if (!window.confirm('Delete this todo permanently?')) return;
    await deleteTodo(todo.id);
    toast('Todo deleted');
    navigate('/');
  }

  if (loading) return (
    <div className="page"><div className="empty-state"><div className="icon">⏳</div><h3>Loading…</h3></div></div>
  );

  if (!todo) return (
    <div className="page">
      <button className="btn btn-ghost mb-2" onClick={() => navigate('/')}>← Back to list</button>
      <div className="empty-state"><div className="icon">😕</div><h3>Todo not found</h3><p>It may have been deleted.</p></div>
    </div>
  );

  const subtasksDone = (todo.subtasks || []).filter(s => s.completed).length;
  const subtasksTotal = (todo.subtasks || []).length;
  const progress = subtasksTotal > 0 ? Math.round((subtasksDone / subtasksTotal) * 100) : null;
  const overdue = isOverdue(todo.dueDate) && !todo.completed;

  return (
    <div className="page">
      {/* Nav */}
      <div className="flex items-center gap-2 mb-2" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-ghost" onClick={() => navigate('/')}>← All Todos</button>
        <div className="flex gap-1">
          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑 Delete</button>
        </div>
      </div>

      {/* Main card */}
      <div className="card" style={{ borderLeft: `5px solid ${todo.priority === 'high' ? 'var(--danger)' : todo.priority === 'medium' ? 'var(--warning)' : 'var(--success)'}` }}>
        <div className="flex items-center gap-2 mb-2">
          <div className={`checkbox ${todo.completed ? 'checked' : ''}`}
            style={{ width: 28, height: 28, borderRadius: 8 }}
            onClick={handleToggle} role="checkbox" aria-checked={todo.completed} tabIndex={0}
            onKeyDown={e => e.key === ' ' && handleToggle()}>
            {todo.completed && <svg width="14" height="14" viewBox="0 0 12 12" fill="none">
              <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>}
          </div>
          <h1 style={{ fontSize: '1.5rem', textDecoration: todo.completed ? 'line-through' : 'none', opacity: todo.completed ? 0.5 : 1 }}>
            {todo.title}
          </h1>
        </div>

        {/* Status badges */}
        <div className="flex items-center gap-1 mb-2" style={{ flexWrap: 'wrap' }}>
          <span className={`priority priority-${todo.priority}`}>
            {todo.priority === 'high' ? '🔴' : todo.priority === 'medium' ? '🟡' : '🟢'} {todo.priority} priority
          </span>
          {todo.completed ? (
            <span style={{ background: '#f0fdf4', color: 'var(--success)', borderRadius: 99, padding: '0.2rem 0.7rem', fontSize: '0.78rem', fontWeight: 700 }}>
              ✓ Completed
            </span>
          ) : overdue ? (
            <span style={{ background: '#fff1f2', color: 'var(--danger)', borderRadius: 99, padding: '0.2rem 0.7rem', fontSize: '0.78rem', fontWeight: 700 }}>
              ⚠ Overdue
            </span>
          ) : (
            <span style={{ background: 'var(--accent-light)', color: 'var(--accent)', borderRadius: 99, padding: '0.2rem 0.7rem', fontSize: '0.78rem', fontWeight: 700 }}>
              ● Active
            </span>
          )}
          {todo.tags && todo.tags.map(t => <span key={t} className="tag">{t}</span>)}
        </div>

        {/* Description */}
        {todo.description && (
          <div style={{ background: 'var(--bg)', borderRadius: 8, padding: '1rem', marginBottom: '1rem', lineHeight: 1.7, color: 'var(--ink-soft)' }}>
            {todo.description}
          </div>
        )}

        {/* Metadata grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          {[
            { label: 'Due Date', value: todo.dueDate ? <span className={overdue ? 'overdue' : ''}>{formatDate(todo.dueDate)}</span> : '—' },
            { label: 'Created', value: formatDate(todo.createdAt, true) },
            { label: 'Last Updated', value: formatDate(todo.updatedAt, true) },
            { label: 'Completed On', value: todo.completedAt ? formatDate(todo.completedAt, true) : '—' },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: 'var(--bg)', borderRadius: 8, padding: '0.75rem' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ink-muted)', marginBottom: '0.25rem' }}>{label}</div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Subtasks */}
      {subtasksTotal > 0 && (
        <div className="card mt-2">
          <div className="flex items-center gap-2 mb-2" style={{ justifyContent: 'space-between' }}>
            <h3>Subtasks</h3>
            <span className="text-muted">{subtasksDone}/{subtasksTotal} done</span>
          </div>
          {progress !== null && (
            <div className="mb-2">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <div className="text-muted mt-1" style={{ textAlign: 'right', fontSize: '0.8rem' }}>{progress}%</div>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {todo.subtasks.map(s => (
              <div key={s.id} className="flex items-center gap-2"
                style={{ padding: '0.6rem', borderRadius: 8, background: s.completed ? '#f9f9ff' : 'transparent', cursor: 'pointer' }}
                onClick={() => handleToggleSubtask(s)}>
                <div className={`checkbox ${s.completed ? 'checked' : ''}`} style={{ width: 18, height: 18, borderRadius: 5 }}>
                  {s.completed && <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>}
                </div>
                <span style={{ textDecoration: s.completed ? 'line-through' : 'none', opacity: s.completed ? 0.5 : 1, fontSize: '0.9rem' }}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mark complete CTA */}
      <div className="mt-3" style={{ textAlign: 'center' }}>
        <button className={`btn ${todo.completed ? 'btn-ghost' : 'btn-primary'}`} onClick={handleToggle}>
          {todo.completed ? '↩ Mark as Active' : '✓ Mark as Complete'}
        </button>
      </div>

      {/* Edit modal */}
      {editing && (
        <TodoForm initial={todo} onSave={handleUpdate} onClose={() => setEditing(false)} />
      )}
    </div>
  );
}

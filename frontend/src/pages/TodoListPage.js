import React, { useState, useEffect, useCallback } from 'react';
import { fetchTodos, createTodo, updateTodo, patchTodo, deleteTodo, clearCompleted } from '../api/todos';
import TodoCard from '../components/TodoCard';
import TodoForm from '../components/TodoForm';
import { useToast } from '../components/Toast';

export default function TodoListPage({ navigate }) {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filters, setFilters] = useState({ status: 'all', priority: 'all', search: '', sortBy: 'createdAt', order: 'desc' });
  const toast = useToast();

  const load = useCallback(async () => {
    try {
      const params = {};
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.priority !== 'all') params.priority = filters.priority;
      if (filters.search) params.search = filters.search;
      if (filters.sortBy) { params.sortBy = filters.sortBy; params.order = filters.order; }
      const data = await fetchTodos(params);
      setTodos(data);
    } catch (e) { toast(e.message, 'error'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  async function handleCreate(data) {
    const t = await createTodo(data);
    toast('Todo created!');
    setTodos(prev => [t, ...prev]);
  }

  async function handleUpdate(data) {
    const t = await updateTodo(editing.id, data);
    toast('Todo updated!');
    setTodos(prev => prev.map(x => x.id === t.id ? t : x));
    setEditing(null);
  }

  async function handleToggle(todo) {
    const t = await patchTodo(todo.id, { completed: !todo.completed });
    setTodos(prev => prev.map(x => x.id === t.id ? t : x));
    toast(t.completed ? '✓ Marked complete' : 'Marked active');
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this todo?')) return;
    await deleteTodo(id);
    setTodos(prev => prev.filter(x => x.id !== id));
    toast('Todo deleted');
  }

  async function handleClearCompleted() {
    if (!window.confirm('Clear all completed todos?')) return;
    await clearCompleted();
    toast('Completed todos cleared');
    load();
  }

  const stats = {
    total: todos.length,
    done: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length,
  };

  return (
    <div className="page">
      {/* Header */}
      <header className="app-header">
        <div className="logo">
          <div className="logo-icon">✓</div>
          <h1>Taskly</h1>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + New Todo
        </button>
      </header>

      {/* Stats bar */}
      <div className="flex gap-2 mb-2" style={{ flexWrap: 'wrap' }}>
        {[
          { label: 'Total', value: stats.total, color: 'var(--accent)' },
          { label: 'Active', value: stats.active, color: 'var(--warning)' },
          { label: 'Done', value: stats.done, color: 'var(--success)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ flex: 1, minWidth: 120, textAlign: 'center', padding: '0.75rem' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: s.color }}>{s.value}</div>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card mb-2" style={{ padding: '1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: '0.75rem', alignItems: 'center' }}>
          <input className="input" placeholder="🔍 Search todos…" value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} />
          <select className="select" style={{ width: 'auto' }} value={filters.status}
            onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          <select className="select" style={{ width: 'auto' }} value={filters.priority}
            onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
            <option value="all">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select className="select" style={{ width: 'auto' }} value={`${filters.sortBy}:${filters.order}`}
            onChange={e => {
              const [sortBy, order] = e.target.value.split(':');
              setFilters(f => ({ ...f, sortBy, order }));
            }}>
            <option value="createdAt:desc">Newest First</option>
            <option value="createdAt:asc">Oldest First</option>
            <option value="dueDate:asc">Due Soon</option>
            <option value="priority:desc">Priority</option>
          </select>
        </div>
      </div>

      {/* Todo list */}
      {loading ? (
        <div className="empty-state"><div className="icon">⏳</div><h3>Loading…</h3></div>
      ) : todos.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📋</div>
          <h3>No todos found</h3>
          <p>Click <strong>+ New Todo</strong> to get started.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {todos.map(t => (
            <TodoCard key={t.id} todo={t} navigate={navigate}
              onToggle={handleToggle}
              onEdit={t => { setEditing(t); setShowForm(true); }}
              onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Footer actions */}
      {stats.done > 0 && (
        <div className="mt-3" style={{ textAlign: 'center' }}>
          <button className="btn btn-ghost btn-sm" onClick={handleClearCompleted}>
            🗑 Clear {stats.done} completed
          </button>
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <TodoForm
          initial={editing}
          onSave={editing ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      <style>{`
        .todo-title-btn {
          background: none; border: none; cursor: pointer;
          font-size: 0.95rem; font-weight: 600; color: var(--ink);
          text-align: left; padding: 0;
        }
        .todo-title-btn:hover { color: var(--accent); }
        .completed-card { opacity: 0.7; }
        @media (max-width: 600px) {
          div[style*="gridTemplateColumns"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

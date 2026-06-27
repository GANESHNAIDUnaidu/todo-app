import React from 'react';

function formatDate(d) {
  if (!d) return null;
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(d) {
  if (!d) return false;
  return new Date(d) < new Date(new Date().toDateString());
}

export default function TodoCard({ todo, onToggle, onEdit, onDelete, navigate }) {
  const overdue = isOverdue(todo.dueDate) && !todo.completed;
  const subtasksDone = (todo.subtasks || []).filter(s => s.completed).length;
  const subtasksTotal = (todo.subtasks || []).length;
  const progress = subtasksTotal > 0 ? (subtasksDone / subtasksTotal) * 100 : null;

  return (
    <div className={`card todo-card ${todo.completed ? 'completed-card' : ''}`}
      style={{ borderLeft: `4px solid ${todo.priority === 'high' ? 'var(--danger)' : todo.priority === 'medium' ? 'var(--warning)' : 'var(--success)'}` }}>
      <div className="flex items-center gap-2" style={{ justifyContent: 'space-between' }}>
        <div className="flex items-center gap-2" style={{ flex: 1, minWidth: 0 }}>
          <div className={`checkbox ${todo.completed ? 'checked' : ''}`} onClick={() => onToggle(todo)}
            role="checkbox" aria-checked={todo.completed} tabIndex={0}
            onKeyDown={e => e.key === ' ' && onToggle(todo)}>
            {todo.completed && <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <button className="todo-title-btn" onClick={() => navigate(`/todo?id=${todo.id}`)}>
              <span className={todo.completed ? 'line-through' : ''}>{todo.title}</span>
            </button>
            {todo.description && (
              <p className="text-muted" style={{ marginTop: '0.15rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {todo.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button className="btn-icon btn-sm" onClick={() => onEdit(todo)} title="Edit">✏️</button>
          <button className="btn-icon btn-sm" onClick={() => onDelete(todo.id)} title="Delete"
            style={{ color: 'var(--danger)' }}>🗑</button>
        </div>
      </div>

      <div className="flex items-center gap-1 mt-1" style={{ flexWrap: 'wrap' }}>
        <span className={`priority priority-${todo.priority}`}>
          {todo.priority === 'high' ? '🔴' : todo.priority === 'medium' ? '🟡' : '🟢'} {todo.priority}
        </span>
        {todo.dueDate && (
          <span className={`text-muted ${overdue ? 'overdue' : ''}`} style={{ fontSize: '0.78rem' }}>
            📅 {overdue ? '⚠ ' : ''}{formatDate(todo.dueDate)}
          </span>
        )}
        {todo.tags && todo.tags.map(t => <span key={t} className="tag" style={{ fontSize: '0.7rem', padding: '0.1rem 0.5rem' }}>{t}</span>)}
        {subtasksTotal > 0 && (
          <span className="text-muted" style={{ fontSize: '0.78rem' }}>☑ {subtasksDone}/{subtasksTotal}</span>
        )}
      </div>

      {progress !== null && (
        <div className="mt-1">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';

const EMPTY = { title: '', description: '', priority: 'medium', dueDate: '', tags: [], subtasks: [] };

export default function TodoForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial ? {
    ...initial,
    dueDate: initial.dueDate ? initial.dueDate.slice(0, 10) : '',
    tags: initial.tags || [],
    subtasks: initial.subtasks || [],
  } : EMPTY);
  const [tagInput, setTagInput] = useState('');
  const [subtaskInput, setSubtaskInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  function addTag(e) {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!form.tags.includes(tagInput.trim())) set('tags', [...form.tags, tagInput.trim()]);
      setTagInput('');
    }
  }

  function removeTag(t) { set('tags', form.tags.filter(x => x !== t)); }

  function addSubtask(e) {
    if (e.key === 'Enter' && subtaskInput.trim()) {
      e.preventDefault();
      set('subtasks', [...form.subtasks, { title: subtaskInput.trim(), completed: false }]);
      setSubtaskInput('');
    }
  }

  function removeSubtask(i) { set('subtasks', form.subtasks.filter((_, idx) => idx !== i)); }

  async function handleSubmit() {
    if (!form.title.trim()) { setError('Title is required'); return; }
    setLoading(true); setError('');
    try {
      await onSave({ ...form, dueDate: form.dueDate || null });
      onClose();
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{initial ? 'Edit Todo' : 'New Todo'}</h2>
          <button className="btn-icon" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-body">
          {error && <p style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</p>}

          <div className="form-group">
            <label>Title *</label>
            <input className="input" value={form.title} onChange={e => set('title', e.target.value)}
              placeholder="What needs to be done?" onKeyDown={e => e.key === 'Enter' && handleSubmit()} autoFocus />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea className="textarea" value={form.description} onChange={e => set('description', e.target.value)}
              placeholder="Add notes or details…" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Priority</label>
              <select className="select" value={form.priority} onChange={e => set('priority', e.target.value)}>
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input className="input" type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label>Tags (press Enter to add)</label>
            <input className="input" value={tagInput} onChange={e => setTagInput(e.target.value)}
              onKeyDown={addTag} placeholder="Add a tag…" />
            {form.tags.length > 0 && (
              <div className="flex gap-1 mt-1" style={{ flexWrap: 'wrap' }}>
                {form.tags.map(t => (
                  <span key={t} className="tag">{t} <span className="tag-remove" onClick={() => removeTag(t)}>×</span></span>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Subtasks (press Enter to add)</label>
            <input className="input" value={subtaskInput} onChange={e => setSubtaskInput(e.target.value)}
              onKeyDown={addSubtask} placeholder="Add a subtask…" />
            {form.subtasks.length > 0 && (
              <div className="mt-1" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {form.subtasks.map((s, i) => (
                  <div key={i} className="flex items-center gap-1" style={{ justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.875rem' }}>· {s.title}</span>
                    <button className="btn-icon btn-sm" onClick={() => removeSubtask(i)}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-1" style={{ justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? '…' : initial ? 'Save Changes' : 'Create Todo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

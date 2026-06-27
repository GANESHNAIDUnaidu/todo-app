const BASE = '/api/todos';

export async function fetchTodos(params = {}) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE}${qs ? '?' + qs : ''}`);
  if (!res.ok) throw new Error('Failed to fetch todos');
  return res.json();
}

export async function fetchTodo(id) {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error('Todo not found');
  return res.json();
}

export async function createTodo(data) {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create todo');
  }
  return res.json();
}

export async function updateTodo(id, data) {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update todo');
  return res.json();
}

export async function patchTodo(id, data) {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update todo');
  return res.json();
}

export async function patchSubtask(todoId, subtaskId, data) {
  const res = await fetch(`${BASE}/${todoId}/subtasks/${subtaskId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update subtask');
  return res.json();
}

export async function deleteTodo(id) {
  const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete todo');
  return res.json();
}

export async function clearCompleted() {
  const res = await fetch(`${BASE}?clearCompleted=true`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to clear completed');
  return res.json();
}

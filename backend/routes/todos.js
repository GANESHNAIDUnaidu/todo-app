const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readTodos, writeTodos } = require('./store');

const router = express.Router();

// GET /api/todos - list all todos (supports ?status=&priority=&search= filters)
router.get('/', (req, res) => {
  let todos = readTodos();
  const { status, priority, search, sortBy, order } = req.query;

  if (status && status !== 'all') {
    if (status === 'completed') todos = todos.filter(t => t.completed);
    else if (status === 'active') todos = todos.filter(t => !t.completed);
  }

  if (priority && priority !== 'all') {
    todos = todos.filter(t => t.priority === priority);
  }

  if (search) {
    const q = search.toLowerCase();
    todos = todos.filter(t =>
      t.title.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q)) ||
      (t.tags && t.tags.some(tag => tag.toLowerCase().includes(q)))
    );
  }

  if (sortBy) {
    todos.sort((a, b) => {
      let aVal = a[sortBy], bVal = b[sortBy];
      if (sortBy === 'dueDate') {
        aVal = aVal ? new Date(aVal) : new Date('9999');
        bVal = bVal ? new Date(bVal) : new Date('9999');
      }
      if (aVal < bVal) return order === 'desc' ? 1 : -1;
      if (aVal > bVal) return order === 'desc' ? -1 : 1;
      return 0;
    });
  }

  res.json(todos);
});

// GET /api/todos/:id - get single todo
router.get('/:id', (req, res) => {
  const todos = readTodos();
  const todo = todos.find(t => t.id === req.params.id);
  if (!todo) return res.status(404).json({ error: 'Todo not found' });
  res.json(todo);
});

// POST /api/todos - create todo
router.post('/', (req, res) => {
  const { title, description, priority, dueDate, tags, subtasks } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const newTodo = {
    id: uuidv4(),
    title: title.trim(),
    description: description || '',
    completed: false,
    priority: priority || 'medium',
    dueDate: dueDate || null,
    tags: tags || [],
    subtasks: (subtasks || []).map(s => ({
      id: uuidv4(),
      title: s.title || s,
      completed: false,
    })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    completedAt: null,
  };

  const todos = readTodos();
  todos.push(newTodo);
  writeTodos(todos);
  res.status(201).json(newTodo);
});

// PUT /api/todos/:id - full update
router.put('/:id', (req, res) => {
  const todos = readTodos();
  const idx = todos.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Todo not found' });

  const { title, description, priority, dueDate, tags, subtasks } = req.body;
  if (title !== undefined && !title.trim()) {
    return res.status(400).json({ error: 'Title cannot be empty' });
  }

  todos[idx] = {
    ...todos[idx],
    ...(title !== undefined && { title: title.trim() }),
    ...(description !== undefined && { description }),
    ...(priority !== undefined && { priority }),
    ...(dueDate !== undefined && { dueDate }),
    ...(tags !== undefined && { tags }),
    ...(subtasks !== undefined && {
      subtasks: subtasks.map(s => ({
        id: s.id || uuidv4(),
        title: s.title,
        completed: s.completed || false,
      }))
    }),
    updatedAt: new Date().toISOString(),
  };

  writeTodos(todos);
  res.json(todos[idx]);
});

// PATCH /api/todos/:id - partial update (toggle, etc.)
router.patch('/:id', (req, res) => {
  const todos = readTodos();
  const idx = todos.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Todo not found' });

  const prev = todos[idx];
  todos[idx] = { ...prev, ...req.body, updatedAt: new Date().toISOString() };

  // Track completion time
  if (req.body.completed === true && !prev.completed) {
    todos[idx].completedAt = new Date().toISOString();
  } else if (req.body.completed === false) {
    todos[idx].completedAt = null;
  }

  writeTodos(todos);
  res.json(todos[idx]);
});

// PATCH /api/todos/:id/subtasks/:subtaskId - toggle subtask
router.patch('/:id/subtasks/:subtaskId', (req, res) => {
  const todos = readTodos();
  const idx = todos.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Todo not found' });

  const todo = todos[idx];
  const subtaskIdx = todo.subtasks.findIndex(s => s.id === req.params.subtaskId);
  if (subtaskIdx === -1) return res.status(404).json({ error: 'Subtask not found' });

  todo.subtasks[subtaskIdx] = { ...todo.subtasks[subtaskIdx], ...req.body };
  todo.updatedAt = new Date().toISOString();
  writeTodos(todos);
  res.json(todo);
});

// DELETE /api/todos/:id
router.delete('/:id', (req, res) => {
  const todos = readTodos();
  const idx = todos.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Todo not found' });

  todos.splice(idx, 1);
  writeTodos(todos);
  res.json({ message: 'Todo deleted' });
});

// DELETE /api/todos - bulk delete completed
router.delete('/', (req, res) => {
  const { clearCompleted } = req.query;
  if (clearCompleted === 'true') {
    const todos = readTodos().filter(t => !t.completed);
    writeTodos(todos);
    return res.json({ message: 'Completed todos cleared' });
  }
  res.status(400).json({ error: 'No bulk action specified' });
});

module.exports = router;

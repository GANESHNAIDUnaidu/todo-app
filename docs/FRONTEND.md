# Frontend Documentation

## Overview

The frontend is a React 18 application that uses the browser's **History API** for multi-page navigation — no SPA router library (e.g. React Router) is used. This means the app has distinct URL paths that can be bookmarked, shared, and navigated with browser back/forward buttons.

---

## Pages

### Page 1: Todo List — `/`

**File:** `src/pages/TodoListPage.js`

The main landing page showing all todos.

#### Components rendered:
- **Header** — App logo + "New Todo" button
- **Stats bar** — Total / Active / Done counts
- **Filter bar** — Search input, status dropdown, priority dropdown, sort dropdown
- **Todo cards** — One `<TodoCard>` per todo
- **TodoForm modal** — Shown when creating or editing

#### User interactions:
| Action | Trigger |
|---|---|
| Open create form | Click "+ New Todo" |
| Edit a todo | Click ✏️ on a card |
| Delete a todo | Click 🗑 on a card → confirm dialog |
| Toggle complete | Click the checkbox on a card |
| Navigate to detail | Click the todo's title text |
| Filter/search | Change any filter control (re-fetches from API) |
| Clear completed | Footer button (visible when ≥1 todo is completed) |

---

### Page 2: Todo Detail — `/todo?id=<uuid>`

**File:** `src/pages/TodoDetailPage.js`

The single-todo view. Receives the todo's UUID as a query parameter (`id`).

#### Information displayed:
- Title (with strikethrough if completed)
- Status badge (Active / Completed / Overdue)
- Priority badge
- Tags
- Full description block
- Metadata grid: Due Date, Created, Last Updated, Completed On
- Subtasks list with individual checkboxes and a progress bar

#### User interactions:
| Action | Trigger |
|---|---|
| Toggle complete | Click checkbox or "Mark as Complete" CTA button |
| Toggle a subtask | Click any subtask row |
| Edit todo | Click ✏️ Edit button → opens form modal |
| Delete todo | Click 🗑 Delete → confirm → redirects to `/` |
| Go back | Click "← All Todos" |

---

## Component Reference

### `<TodoCard>`
**File:** `src/components/TodoCard.js`

Renders a single todo as a list card. Props:
- `todo` — Todo object
- `navigate(path)` — navigation callback
- `onToggle(todo)` — called when checkbox clicked
- `onEdit(todo)` — called when edit button clicked
- `onDelete(id)` — called when delete button clicked

Visual indicators:
- Left border color encodes priority (green/amber/red)
- Overdue date shown in red with ⚠
- Subtask progress bar when subtasks exist
- Line-through title when completed

### `<TodoForm>`
**File:** `src/components/TodoForm.js`

Modal form for creating and editing todos. Props:
- `initial` — Existing todo for edit mode; `null` for create
- `onSave(data)` — async callback; receives form data
- `onClose()` — called when modal dismissed

Fields:
- Title (required)
- Description (textarea)
- Priority (select: low/medium/high)
- Due date (date picker)
- Tags (chip input — press Enter to add)
- Subtasks (chip input — press Enter to add)

### `<Toast>` / `useToast()`
**File:** `src/components/Toast.js`

Context-based notification system. Usage:
```js
const toast = useToast();
toast('Todo created!');           // success (default)
toast('Something failed', 'error'); // error
```
Toasts auto-dismiss after 3 seconds.

---

## API Client

**File:** `src/api/todos.js`

Thin fetch wrappers that map to each backend endpoint. All functions are async and throw on non-OK responses.

```js
fetchTodos(params)                   // GET /api/todos?...
fetchTodo(id)                        // GET /api/todos/:id
createTodo(data)                     // POST /api/todos
updateTodo(id, data)                 // PUT /api/todos/:id
patchTodo(id, data)                  // PATCH /api/todos/:id
patchSubtask(todoId, subtaskId, data) // PATCH /api/todos/:id/subtasks/:sid
deleteTodo(id)                       // DELETE /api/todos/:id
clearCompleted()                     // DELETE /api/todos?clearCompleted=true
```

---

## Routing

Navigation uses `window.history.pushState` and `popstate` events in `App.js`.

| URL | Page |
|---|---|
| `/` | TodoListPage |
| `/todo?id=<uuid>` | TodoDetailPage |

The frontend proxy in `package.json` forwards `/api/*` requests to `http://localhost:3001` during development.

---

## Styling

All styles live in `src/App.css` using CSS custom properties (design tokens):

| Token | Value | Use |
|---|---|---|
| `--accent` | `#6c63ff` | Primary actions, focus rings |
| `--ink` | `#1a1a2e` | Body text |
| `--bg` | `#f8f7ff` | Page background |
| `--danger` | `#ef4444` | High priority, overdue, delete |
| `--warning` | `#f59e0b` | Medium priority |
| `--success` | `#22c55e` | Low priority, complete state |

No external CSS frameworks are used.

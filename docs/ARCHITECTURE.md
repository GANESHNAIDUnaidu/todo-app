# Architecture

## Overview

Taskly is a classical two-tier web application: a React single-HTML-shell frontend communicates with an Express REST API backend over HTTP. The backend persists data to a local JSON file.

```
Browser
  │  GET /          → React shell (port 3000, dev server)
  │  GET /todo?id=  → same shell, different JS-rendered page
  │
  └─► Fetch /api/*  ──────────────────────────────────────►  Express (port 3001)
                      (proxied in dev by CRA proxy)              │
                                                                  └─► todos.json
```

---

## Backend Architecture

```
server.js
  ├── express()
  ├── cors()             — allows requests from :3000
  ├── express.json()     — parses request body
  └── /api/todos         → routes/todos.js
                              └── routes/store.js  (read/write todos.json)
```

### Data persistence (`routes/store.js`)

The store module wraps synchronous Node.js `fs` calls:
- `readTodos()` — parses `data/todos.json` into a JS array
- `writeTodos(arr)` — serializes and overwrites `data/todos.json`

The file is created automatically on first run. For production use, replace with a proper database (SQLite, PostgreSQL, MongoDB, etc.) by swapping only this module.

### Route design

All routes follow REST conventions:

| Method | Path | Action |
|---|---|---|
| GET | `/api/todos` | List (with filter/sort/search) |
| GET | `/api/todos/:id` | Read one |
| POST | `/api/todos` | Create |
| PUT | `/api/todos/:id` | Full replace |
| PATCH | `/api/todos/:id` | Partial update |
| PATCH | `/api/todos/:id/subtasks/:sid` | Update subtask |
| DELETE | `/api/todos/:id` | Delete one |
| DELETE | `/api/todos?clearCompleted=true` | Bulk delete |

---

## Frontend Architecture

```
index.js
  └── <ToastProvider>   (React Context for notifications)
        └── <App>       (client-side router — reads window.location)
              ├── <TodoListPage>    (route: /)
              └── <TodoDetailPage>  (route: /todo?id=...)
```

### Routing strategy

The app uses the **browser History API** directly (`pushState` + `popstate`), without any router library. `App.js` reads `window.location.pathname` to decide which page to render, and passes a `navigate(path)` function down as a prop.

This is intentionally minimal — the requirement was "multiple page instead of SPA." Each page is a discrete React component that fetches its own data and manages its own state.

### State management

Each page component is self-contained. There is no global state store (no Redux, no Zustand). Data flows as:
1. Page mounts → calls API → sets local `useState`
2. User action → calls API → updates local `useState` optimistically or by re-fetch

Shared cross-cutting concern (toasts) is handled via React Context (`ToastProvider`).

---

## Key Design Decisions

| Decision | Rationale |
|---|---|
| JSON file storage | Simple, zero-dependency persistence for the challenge scope. Easily swappable. |
| No router library | Demonstrates understanding of the History API; meets the multi-page requirement without unnecessary dependencies. |
| CSS custom properties | Single source of truth for the design system; easy to theme. |
| PUT vs PATCH | PUT for full form edits (all fields known); PATCH for quick toggles (only changed field sent). |
| Subtask nested route | `PATCH /todos/:id/subtasks/:sid` keeps subtask logic encapsulated and RESTful. |
| CRA proxy | Avoids CORS issues in development without needing to configure anything extra. |

# Taskly – Full-Stack Todo Application

A full-stack Todo application built with **React** (multi-page frontend) and **Node.js + Express** (REST API backend), with data persisted in a local JSON file.

---

## Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [API Documentation](./docs/API.md)
- [Frontend Documentation](./docs/FRONTEND.md)
- [Architecture](./docs/ARCHITECTURE.md)

---

## Features

### Todo List Page (`/`)
| Feature | Description |
|---|---|
| Create Todo | Modal form with title, description, priority, due date, tags, and subtasks |
| View All Todos | Paginated card-based list with visual priority indicators |
| Toggle Complete | Click the checkbox on any card to mark it done/undone |
| Edit Todo | Inline modal to update any field of an existing todo |
| Delete Todo | Removes a single todo with a confirmation prompt |
| Clear Completed | Bulk-removes all completed todos at once |
| Search | Live text search across title, description, and tags |
| Filter by Status | Show All / Active / Completed todos |
| Filter by Priority | Show All / High / Medium / Low priority todos |
| Sort | Sort by Newest, Oldest, Due Date (ascending), or Priority |
| Stats Bar | Summary counts of Total, Active, and Completed todos |
| Subtask Progress | Visual progress bar on cards that have subtasks |
| Overdue Warning | Highlights past-due todos with a red date and ⚠ icon |
| Navigate to Detail | Click a todo's title to open its dedicated detail page |

### Todo Detail Page (`/todo?id=<uuid>`)
| Feature | Description |
|---|---|
| Full Todo View | Displays all fields: title, description, priority, tags, dates |
| Metadata Panel | Shows created, updated, and completed timestamps |
| Toggle Complete | Large CTA button to mark the todo done or active |
| Toggle Subtasks | Click individual subtasks to mark them done; progress bar updates live |
| Edit | Opens the same modal form to update any field |
| Delete | Deletes the todo and redirects back to the list |
| Overdue Badge | Shows an ⚠ Overdue badge if the due date has passed |
| Back Navigation | "← All Todos" button using browser History API (no full reload) |

### Data Model (per Todo)
```json
{
  "id": "uuid",
  "title": "string",
  "description": "string",
  "completed": false,
  "priority": "low | medium | high",
  "dueDate": "2025-12-31 | null",
  "tags": ["string"],
  "subtasks": [{ "id": "uuid", "title": "string", "completed": false }],
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601",
  "completedAt": "ISO8601 | null"
}
```

---

## Project Structure

```
todo-app/
├── backend/
│   ├── server.js          # Express app entry point
│   ├── routes/
│   │   ├── todos.js       # CRUD route handlers
│   │   └── store.js       # File-based JSON persistence
│   ├── data/
│   │   └── todos.json     # Auto-created data file
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js         # Client-side router
│   │   ├── App.css        # Global design system
│   │   ├── index.js       # React entry point
│   │   ├── api/
│   │   │   └── todos.js   # API client (fetch wrappers)
│   │   ├── components/
│   │   │   ├── TodoCard.js   # List card component
│   │   │   ├── TodoForm.js   # Create/edit modal
│   │   │   └── Toast.js      # Notification system
│   │   └── pages/
│   │       ├── TodoListPage.js    # Page 1: /
│   │       └── TodoDetailPage.js  # Page 2: /todo?id=...
│   └── package.json
└── docs/
    ├── API.md
    ├── FRONTEND.md
    └── ARCHITECTURE.md
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Start the Backend
```bash
cd backend
npm install
npm start
# API running on http://localhost:3001
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000
```

The frontend proxies `/api/*` requests to the backend automatically (configured in `package.json`).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, plain CSS (no framework) |
| Routing | Browser History API (multi-page, no SPA router lib) |
| Backend | Node.js, Express 4 |
| Persistence | JSON file (`backend/data/todos.json`) |
| ID generation | `uuid` v4 |
| HTTP client | Fetch API |

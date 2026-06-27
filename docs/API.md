# API Documentation

Base URL: `http://localhost:3001/api`

All request and response bodies use `application/json`.

---

## Endpoints

### `GET /todos`
Returns all todos. Supports query parameters for filtering and sorting.

**Query Parameters**

| Param | Values | Description |
|---|---|---|
| `status` | `all`, `active`, `completed` | Filter by completion state |
| `priority` | `all`, `low`, `medium`, `high` | Filter by priority level |
| `search` | string | Case-insensitive search in title, description, tags |
| `sortBy` | `createdAt`, `updatedAt`, `dueDate`, `priority` | Field to sort by |
| `order` | `asc`, `desc` | Sort direction |

**Response** `200 OK` — Array of Todo objects.

---

### `GET /todos/:id`
Returns a single todo by UUID.

**Response**
- `200 OK` — Todo object
- `404 Not Found` — `{ "error": "Todo not found" }`

---

### `POST /todos`
Creates a new todo.

**Request Body**
```json
{
  "title": "string (required)",
  "description": "string",
  "priority": "low | medium | high (default: medium)",
  "dueDate": "YYYY-MM-DD | null",
  "tags": ["string"],
  "subtasks": [{ "title": "string" }]
}
```

**Response**
- `201 Created` — Created Todo object
- `400 Bad Request` — `{ "error": "Title is required" }`

---

### `PUT /todos/:id`
Full update of an existing todo. All provided fields replace existing values.

**Request Body** — Same shape as POST (all fields optional except `title` must not be empty if provided).

**Response**
- `200 OK` — Updated Todo object
- `400 Bad Request` — Validation error
- `404 Not Found`

---

### `PATCH /todos/:id`
Partial update. Use for quick field toggles (e.g. toggling `completed`).

**Request Body** — Any subset of Todo fields.

Special behavior: setting `completed: true` automatically sets `completedAt` to the current timestamp. Setting `completed: false` clears `completedAt`.

**Response** `200 OK` — Updated Todo object.

---

### `PATCH /todos/:id/subtasks/:subtaskId`
Toggle or update a single subtask within a todo.

**Request Body**
```json
{ "completed": true }
```

**Response** `200 OK` — The parent Todo object (with updated subtasks).

---

### `DELETE /todos/:id`
Permanently deletes a todo.

**Response**
- `200 OK` — `{ "message": "Todo deleted" }`
- `404 Not Found`

---

### `DELETE /todos?clearCompleted=true`
Bulk-deletes all completed todos.

**Response** `200 OK` — `{ "message": "Completed todos cleared" }`

---

### `GET /health`
Health check endpoint.

**Response** `200 OK` — `{ "status": "ok", "timestamp": "ISO8601" }`

---

## Todo Object Schema

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false,
  "priority": "medium",
  "dueDate": "2025-12-31",
  "tags": ["errands", "personal"],
  "subtasks": [
    { "id": "uuid", "title": "Milk", "completed": true },
    { "id": "uuid", "title": "Eggs", "completed": false }
  ],
  "createdAt": "2025-06-01T10:00:00.000Z",
  "updatedAt": "2025-06-02T14:30:00.000Z",
  "completedAt": null
}
```

# TaskMate Backend

Node.js, Express, PostgreSQL and JWT API for TaskMate.

## Requirements

- Node.js 20 or newer
- PostgreSQL 14 or newer

## Setup

1. Create a PostgreSQL database named `taskmate`.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and a unique `JWT_SECRET` of at least 32 characters.
3. Install dependencies with `npm install`.
4. Create the database tables with `npm run db:init`.
5. Start the API with `npm run dev`.

The API runs at `http://localhost:5000` by default. Check `GET /api/v1/health` to verify the API and database connection.

## Authentication

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

Authenticated endpoints require `Authorization: Bearer <token>`.

## Tasks

- `GET /api/v1/tasks?page=1&limit=20&status=pending&priority=high&q=report`
- `POST /api/v1/tasks`
- `GET /api/v1/tasks/:id`
- `PATCH /api/v1/tasks/:id`
- `DELETE /api/v1/tasks/:id`
- `GET /api/v1/tasks/summary`

Task statuses: `pending`, `in_progress`, `completed`.
Task priorities: `low`, `medium`, `high`.

## Register request

```json
{
  "name": "Junaid",
  "email": "junaid@example.com",
  "password": "StrongPass123"
}
```

## Create task request

```json
{
  "title": "Finish TaskMate",
  "description": "Complete the first release",
  "priority": "high",
  "dueAt": null
}
```

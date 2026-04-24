# Supabase Todo App (React + Vite)

This is a React + TypeScript todo app powered by **Supabase** for:
- Authentication (sign up / login / logout)
- Database CRUD operations for todos

## What is Supabase?

Supabase is an open-source backend platform that provides a Postgres database, authentication, storage, and APIs so you can build full-stack apps faster without managing backend infrastructure from scratch.

## Features

- Email/password authentication using Supabase Auth
- Create, read, update, delete todos
- User-scoped todos using `userId`
- Additional todo fields:
  - `deadline`
  - `priority`

## Tech Stack

- React
- TypeScript
- Vite
- `@supabase/supabase-js`

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=YOUR_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Do not commit real keys to version control.

## Database Schema (todos)

Suggested columns in the `todos` table:

- `id` (primary key)
- `userId` (text or uuid; stores authenticated user id)
- `name` (text)
- `deadline` (date, nullable)
- `priority` (text, nullable)

Example SQL:

```sql
create table if not exists todos (
  id bigint generated always as identity primary key,
  "userId" text not null,
  name text not null,
  deadline date,
  priority text
);
```

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

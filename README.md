# My E-Todo

A full-stack todo list web application built with a **Node.js / Express / TypeScript** REST API, a **MySQL** database and a **React / Vite / TypeScript** frontend.

## Features

- Account registration and login (JWT authentication, bcrypt-hashed passwords)
- Create, view, edit and delete your todos (title, description, deadline, status)
- Settings: dark mode toggle and account deletion
- Dark mode preference saved across page reloads
- Automatic "maintenance mode" when the database is unreachable

## Tech Stack

| Layer    | Technologies |
|----------|--------------|
| Backend  | Node.js, Express 5, TypeScript, mysql2, bcryptjs, jsonwebtoken (JWT), dotenv, cors |
| Database | MySQL / MariaDB |
| Frontend | React 19, Vite, TypeScript, React Router, MUI (Material UI + Icons), Emotion, Oxlint |

## Project Structure

```
My-E-Todo/
├── backend/                 # REST API
│   ├── src/
│   │   ├── config/          # Database pool & environment variables
│   │   ├── middleware/      # JWT auth, 404 and error handlers
│   │   ├── routes/          # auth, todos and user logic / queries
│   │   └── index.ts         # Express app & route definitions
│   └── .env.example
├── frontend/                # React + Vite client
│   └── src/
│       ├── components/  # Forms: register, sign in, settings, todo create / update
│       ├── pages/       # Route pages
│       ├── styles/      # CSS (including dark mode)
│       └── App.tsx      # Main todo dashboard
├── docs/                    # Technical & user documentation (PDF)
└── my_e-todo.sql            # Database schema
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended) and npm
- A running MySQL (or MariaDB) server

### 1. Set up the database

Import the schema, which creates the `my_e-todo` database with the `user` and `todo` tables:

```bash
mysql -u root -p < my_e-todo.sql
```

### 2. Configure and run the backend

```bash
cd backend
cp .env.example .env   # then fill in the values
npm install
npm run dev            # development mode (ts-node)
```

Environment variables (`backend/.env`):

| Variable              | Description                          | Default     |
|-----------------------|--------------------------------------|-------------|
| `SECRET`              | Secret used to sign JWT tokens (required) | —      |
| `PORT`                | API port                             | `3000`      |
| `MYSQL_HOST`          | Database host                        | `localhost` |
| `MYSQL_PORT`          | Database port                        | `3306`      |
| `MYSQL_USER`          | Database user                        | `root`      |
| `MYSQL_ROOT_PASSWORD` | Database password                    | —           |
| `MYSQL_DATABASE`      | Database name                        | `my_e-todo` |

For production:

```bash
npm run build
npm start
```

The API is available at `http://localhost:3000`.

### 3. Run the frontend

The frontend reads the API URL from `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

```bash
cd frontend
npm install
npm run dev
```

The app is available at `http://localhost:5173` (Vite's default port).

| Route       | Page |
|-------------|------|
| `/`         | Todo dashboard (redirects to `/login` if not logged in) |
| `/register` | Create an account |
| `/login`    | Sign in |
| `/setting`  | Settings |

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

## API Reference

All routes except `/register` and `/login` require an `Authorization: Bearer <token>` header. Tokens expire after **1 hour**.

### Authentication

| Method | Route       | Body                                       | Description |
|--------|-------------|--------------------------------------------|-------------|
| POST   | `/register` | `email`, `name`, `firstname`, `password`   | Create an account, returns `{ token }` |
| POST   | `/login`    | `email`, `password`                        | Log in, returns `{ token }` |

### Users

| Method | Route                 | Description |
|--------|-----------------------|-------------|
| GET    | `/user`               | Get the logged-in user's information |
| GET    | `/user/todos`         | Get all todos of the logged-in user |
| GET    | `/users/:id or :email`| Get a user by id or email |
| PUT    | `/users/:id`          | Update your own account (`email`, `password`, `firstname`, `name`) |
| DELETE | `/users/:id`          | Delete your own account (and its todos) |

### Todos

| Method | Route         | Description |
|--------|---------------|-------------|
| GET    | `/todos`      | Get all todos |
| GET    | `/todos/:id`  | Get a todo by id |
| POST   | `/todos`      | Create a todo (`title`, `description`, `due_time`, `status`) |
| PUT    | `/todos/:id`  | Update one of your todos |
| DELETE | `/todos/:id`  | Delete one of your todos |

`status` must be one of: `not started`, `todo`, `in progress`, `done`.
`due_time` must be a valid date string (e.g. `2026-12-31 18:00:00`).

### Example

```bash
# Register
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","name":"Doe","firstname":"Jane","password":"secret"}'

# Create a todo
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Groceries","description":"Buy milk","due_time":"2026-12-31 18:00:00","status":"todo"}'
```

### Error responses

| Code | Meaning |
|------|---------|
| 400  | Bad parameter |
| 401  | Missing / invalid token or invalid credentials |
| 403  | Forbidden (resource belongs to another user) |
| 404  | Not found |
| 409  | Account already exists |
| 503  | Database unavailable (maintenance mode) |

The API checks the database connection every 5 seconds and automatically returns `503` responses while it is unreachable.

## Documentation

More details are available in the `docs/` folder:

- [Technical documentation](docs/MyEtodo_Technical_Documentation.pdf)
- [User documentation](docs/MyEtodo_User_Documentation.pdf)

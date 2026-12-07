import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { pool } from "./config/db";
import { registerUser, loginUser, isValidLoginBody, isValidRegisterBody } from "./routes/auth/auth";
import { createTodo, getTodosUser, getTodos, getTodoById, deleteTodoById, updateTodoById, updateUserById, isValidTodoBody } from "./routes/todos/todos";
import { getUserByIdOrEmail, getPublicUser, getTodoOwnerId, deleteUserById, isValidUserUpdateBody } from "./routes/user/user";
import { auth } from "./middleware/auth";
import bcrypt from "bcryptjs";
import { notFound } from "./middleware/notFound";
import { errorHandler, HttpError } from "./middleware/errorHandler";

const app = express();
const port = Number(process.env.PORT) || 3000;

// DATABASE STATUS
let dbAvailable = false;
let checkingDatabase = false;

async function checkDatabase() {
    if (checkingDatabase) return;

    checkingDatabase = true;

    try {
        await pool.query("SELECT 1");
        dbAvailable = true;
    } catch (error) {
        if (dbAvailable) console.error("[DATABASE] Connection lost:", error);
        dbAvailable = false;
    } finally {
        checkingDatabase = false;
    }
}

app.use(express.json());
app.use(cors());

// GLOBAL DATABASE PROTECTION
app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method === "OPTIONS") return next();

    if (!dbAvailable) {
        res.status(503).json({
            status: "maintenance",
            code: "DATABASE_UNAVAILABLE",
            message: "Database connection unavailable",
            retry: true
        });
        return;
    }

    next();
});

// Register a new user [TODO]
app.post("/register", async (req: Request, res: Response) => {
    const body: unknown = req.body;

    if (!isValidRegisterBody(body)) throw new HttpError(400, "Bad parameter");

    const token = await registerUser(body.email, body.name, body.firstname, body.password);
    if (token === undefined) throw new HttpError(409, "Account already exists");

    res.status(201).json({ token });
});

// Login
app.post("/login", async (req: Request, res: Response) => {
    const body: unknown = req.body;

    if (!isValidLoginBody(body)) throw new HttpError(400, "Bad parameter");

    const token = await loginUser(body.email, body.password);
    if (token === undefined) throw new HttpError(401, "Invalid Credentials");

    res.status(200).json({ token });
});

// Get a user's infos from its id OR its email
app.get("/users/:emailorid", auth, async (req: Request<{ emailorid: string }>, res: Response) => {
    const emailorid = req.params.emailorid;

    const user = await getUserByIdOrEmail(emailorid);
    if (user === undefined) throw new HttpError(404, "Not found");

    res.status(200).json(user);
});

app.post("/todos", auth, async (req: Request, res: Response) => {
    const currentUserId = Number(res.locals.userId);
    const body: unknown = req.body;

    if (!isValidTodoBody(body)) throw new HttpError(400, "Bad parameter");
    if (body.user_id !== undefined && body.user_id !== currentUserId) throw new HttpError(403, "Forbidden");

    const todoId = await createTodo(body.title, body.description, body.due_time, body.status, currentUserId);
    const todo = await getTodoById(todoId);

    if (todo === undefined) throw new Error(`Todo ${todoId} not found right after its insertion`);

    res.status(201).json(todo);
});

// Get all the logged-in user's todos
app.get("/user/todos", auth, async (_req: Request, res: Response) => {
    const currentUserId = res.locals.userId;
    res.status(200).json(await getTodosUser(currentUserId));
});

// Get all the todos no matter who is the user logged-in
app.get("/todos", auth, async (_req: Request, res: Response) => {
    res.status(200).json(await getTodos());
});

// Get the todo infos by its id
app.get("/todos/:id", auth, async (req: Request, res: Response) => {
    const todoId = Number(req.params.id);

    if (Number.isNaN(todoId)) throw new HttpError(400, "Bad parameter");

    const todo = await getTodoById(todoId);
    if (todo === undefined) throw new HttpError(404, "Not found");

    res.status(200).json(todo);
});

// Get the logged-in user's infos
app.get("/user", auth, async (_req: Request, res: Response) => {
    const currentUserId = res.locals.userId;

    const user = await getPublicUser(currentUserId);
    if (user === undefined) throw new HttpError(404, "Not found");

    res.status(200).json(user);
});

// Delete a todo by its id
app.delete("/todos/:id", auth, async (req: Request, res: Response) => {
    const todoId = Number(req.params.id);
    const currentUserId = Number(res.locals.userId);

    if (Number.isNaN(todoId)) throw new HttpError(400, "Bad parameter");

    const todo = await getTodoById(todoId);
    if (!todo) throw new HttpError(404, "Not found");

    if (Number(todo.user_id) !== currentUserId) throw new HttpError(403, "Forbidden");

    const deleted = await deleteTodoById(todoId);
    if (!deleted) throw new HttpError(404, "Not found");

    res.status(200).json({ msg: `Successfully deleted record number: ${todoId}` });
});

app.put("/todos/:id", auth, async (req: Request, res: Response) => {
    const todoId = Number(req.params.id);
    const body: unknown = req.body;
    const currentUserId = Number(res.locals.userId);

    if (Number.isNaN(todoId) || !isValidTodoBody(body)) throw new HttpError(400, "Bad parameter");

    const ownerId = await getTodoOwnerId(todoId);
    if (ownerId === undefined) throw new HttpError(404, "Not found");

    if (ownerId !== currentUserId || (body.user_id !== undefined && body.user_id !== currentUserId)) throw new HttpError(403, "Forbidden");

    await updateTodoById(todoId, currentUserId, body.title, body.description, body.due_time, body.status);
    const todo = await getTodoById(todoId);
    if (todo === undefined) throw new HttpError(404, "Not found");

    res.status(200).json(todo);
});

// Update the user by its id
app.put("/users/:id", auth, async (req: Request, res: Response) => {
    const userId = Number(req.params.id);
    const body = req.body;
    const currentUserId = Number(res.locals.userId);

    if (Number.isNaN(userId) || !isValidUserUpdateBody(body)) throw new HttpError(400, "Bad parameter");
    if (userId !== currentUserId) throw new HttpError(403, "Forbidden");
    if (await getPublicUser(userId) === undefined) throw new HttpError(404, "Not found");

    const hash = await bcrypt.hash(body.password, 10);
    await updateUserById(userId, body.email, hash, body.firstname, body.name);

    res.status(200).json(await getPublicUser(userId));
});

// Delete a user by its id
app.delete("/users/:id", auth, async (req: Request, res: Response) => {
    const userId = Number(req.params.id);
    const currentUserId = Number(res.locals.userId);

    if (Number.isNaN(userId)) throw new HttpError(400, "Bad parameter");

    const user = await getPublicUser(userId);
    if (user === undefined) throw new HttpError(404, "Not found");

    if (userId !== currentUserId) throw new HttpError(403, "Forbidden");

    const deleted = await deleteUserById(userId);
    if (!deleted) throw new HttpError(404, "Not found");

    res.status(200).json({ msg: `Successfully deleted record number: ${userId}` });
});

// ---------------------------------------------------------------------------
// START
// ---------------------------------------------------------------------------

// Detect database connection errors immediately
app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    const dbErrorCodes = [
        "ECONNREFUSED",
        "ECONNRESET",
        "ETIMEDOUT",
        "EHOSTUNREACH",
        "PROTOCOL_CONNECTION_LOST",
        "PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR"
    ];

    if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        typeof error.code === "string" &&
        dbErrorCodes.includes(error.code)
    ) {
        dbAvailable = false;

        res.status(503).json({
            status: "maintenance",
            code: "DATABASE_UNAVAILABLE",
            message: "Database connection unavailable",
            retry: true
        });
        return;
    }

    next(error);
});

app.use(notFound);
app.use(errorHandler);

// Start API and check database
async function startServer() {
    await checkDatabase();

    app.listen(port, "0.0.0.0", () => {
        console.log(`API listening on port ${port} (http://localhost:${port})`);
        console.log(`[DATABASE] ${dbAvailable ? "Connected" : "Maintenance mode"}`);
    });

    // Check database every 5 seconds
    setInterval(checkDatabase, 5000);
}

startServer();

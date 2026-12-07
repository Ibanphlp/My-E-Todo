import { ResultSetHeader } from "mysql2";
import { pool } from "../../config/db";
import { RowDataPacket } from "mysql2";


interface Todo extends RowDataPacket {
    id: number;
    title: string;
    description: string;
    created_at: Date;
    due_time: Date;
    status: "not started" | "todo" | "in progress" | "done";
    user_id: number;
}

const STATUSES = ["not started", "todo", "in progress", "done"] as const;
type Status = typeof STATUSES[number];

export interface TodoBody {
    title: string;
    description: string;
    due_time: string;
    status: Status;
    user_id?: number;
}

function isStatus(value: unknown): value is Status {
    return typeof value === "string" && STATUSES.some((s) => s === value);
}


export async function createTodo(title: string, description: string, due_time: string, status: string, user_id: number): Promise<number> {    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO todo (title, description, due_time, status, user_id) VALUES (?, ?, ?, ?, ?)`,
        [title, description, due_time, status, user_id]
    );
    return result.insertId;
}

export async function getTodosUser(currentUserId: number): Promise<Todo[] | []> {
    const [result] = await pool.execute<Todo[]>(
        `SELECT * FROM todo WHERE user_id = ?`,
        [currentUserId]
    );
    return result;
}

export async function getTodos(): Promise<Todo[] | []> {
    const [result] = await pool.execute<Todo[]>(
        `SELECT * FROM todo`,
    );
    return result;
}

export async function getTodoById(todoId: number): Promise<Todo | undefined> {
    const [result] = await pool.execute<Todo[]>(
        `SELECT * FROM todo WHERE id = ?`,
        [todoId]
    );
    return result[0];
}

// Supprime un todo, renvoie true si une ligne a bien été supprimée
export async function deleteTodoById(todoId: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
        `DELETE FROM todo WHERE id = ?`,
        [todoId]
    );
    // If no rows have been affected, nothing has been deleted
    return result.affectedRows > 0;
}

// Update a todo
export async function updateTodoById(todoId: number, userId: number, title: string, description: string, due_time: string, status: string): Promise<void> {
    await pool.execute(
        `UPDATE todo SET title = ?, description = ?, due_time = ?, status = ? WHERE id = ? AND user_id = ?`,
        [title, description, due_time, status, todoId, userId]
    );
}

// Update a user
export async function updateUserById(userId: number, email: string, password: string, firstname: string, name: string): Promise<void> {
    await pool.execute(
        `UPDATE user SET email = ?, password = ?, firstname = ?, name = ? WHERE id = ?`,
        [email, password, firstname, name, userId]
    );
}

export function isValidTodoBody(body: unknown): body is TodoBody {
    return (
        typeof body === "object" &&
        body !== null &&
        "title" in body && typeof body.title === "string" &&
        "description" in body && typeof body.description === "string" &&
        "due_time" in body && typeof body.due_time === "string" &&
        !Number.isNaN(Date.parse(body.due_time)) &&
        "status" in body && isStatus(body.status) &&
        (!("user_id" in body) || body.user_id === undefined || typeof body.user_id === "number")
    );
}
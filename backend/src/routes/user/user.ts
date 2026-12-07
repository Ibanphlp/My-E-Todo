import { RowDataPacket, ResultSetHeader } from "mysql2";
import { pool } from "../../config/db";

export interface PublicUser extends RowDataPacket {
    id: number;
    email: string;
    name: string;
    firstname: string;
    created_at: Date;
}

export interface UserUpdateBody {
    email: string;
    password: string;
    firstname: string;
    name: string;
}

const PUBLIC_COLUMNS = "id, email, name, firstname, created_at";

// Check that the body of a user update has every field, with the right type
export function isValidUserUpdateBody(body: unknown): body is UserUpdateBody {
    return (
        typeof body === "object" &&
        body !== null &&
        "email" in body && typeof body.email === "string" &&
        "password" in body && typeof body.password === "string" &&
        "firstname" in body && typeof body.firstname === "string" &&
        "name" in body && typeof body.name === "string"
    );
}

export async function getUserByIdOrEmail(emailOrId: string): Promise<PublicUser | undefined> {
    // Check with a regex whether the elem is an id or not (true/false)
    const isId = /^\d+$/.test(emailOrId);

    // If its a id, column = id if not column = email
    const column = isId ? 'id' : 'email';

    const [rows] = await pool.execute<PublicUser[]>(
        `SELECT ${PUBLIC_COLUMNS} FROM user WHERE ${column} = ?`,
        [isId ? Number(emailOrId) : emailOrId]
    );

    return rows[0];
}

// Returns the user WITHOUT the password hash, or undefined if it does not exist
export async function getPublicUser(userId: number): Promise<PublicUser | undefined> {
    const [rows] = await pool.execute<PublicUser[]>(
        `SELECT * FROM user WHERE id = ?`,
        [userId]
    );

    return rows[0];
}

// return the id of the user of the todo
export async function getTodoOwnerId(todoId: number): Promise<number | undefined> {
    const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT user_id FROM todo WHERE id = ?`,
        [todoId]
    );
    if (rows.length === 0) {
        return undefined;
    }
    return rows[0].user_id;
}

// Delete a user
export async function deleteUserById(userId: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
        `DELETE FROM user WHERE id = ?`,
        [userId]
    );
    // If no rows have been affected, nothing has been deleted
    return result.affectedRows > 0;
}
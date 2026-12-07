import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ResultSetHeader } from "mysql2";
import { pool } from "../../config/db";
import { RowDataPacket } from "mysql2";
import { SECRET } from "../../config/env";

interface RegisterBody {
    email: string;
    name: string;
    firstname: string;
    password: string;
}

interface LoginBody {
    email: string;
    password: string;
}

export function isValidRegisterBody(body: unknown): body is RegisterBody {
    return (
        typeof body === 'object' &&
        body !== null &&
        'email' in body &&
        typeof body.email === 'string' &&
        'name' in body &&
        typeof body.name === 'string' &&
        'firstname' in body &&
        typeof body.firstname === 'string' &&
        'password' in body &&
        typeof body.password === 'string'
    );
}

export function isValidLoginBody(body: unknown): body is LoginBody {
    return (
        typeof body === 'object' &&
        body !== null &&
        'email' in body &&
        typeof body.email === 'string' &&
        'password' in body &&
        typeof body.password === 'string'
    );
}

function isDuplicateEntry(error: unknown): boolean {
    return typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY";
}

function createToken(userId: number): string {
    return jwt.sign(
        { id: userId }, 
        SECRET, 
        { expiresIn: "1h" });
}

export async function registerUser(email: string, name: string, firstname: string, password: string): Promise<string | undefined> {
    const hash = await bcrypt.hash(password, 10);

    try {
        const [result] = await pool.execute<ResultSetHeader>(
            "INSERT INTO user (email, name, firstname, password) VALUES (?, ?, ?, ?)",
            [email, name, firstname, hash]
        );
        return createToken(result.insertId);    
    } catch (error) {
        if (isDuplicateEntry(error)) return undefined; // already used email -> 409
        throw error; // another error -> 500
    }
}

export async function loginUser(email: string, password: string): Promise<string | undefined> {
    const [rows] = await pool.execute<RowDataPacket[]>(
        "SELECT id, password FROM user WHERE email = ?",
        [email]
    );
    const user = rows[0];
    if (user === undefined) return undefined; // email inconnu → 401

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return undefined; // mauvais mot de passe → 401

    return createToken(user.id);
}
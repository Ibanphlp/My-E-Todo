import { Request, Response } from "express";

// Reached only if no route matched the request
export function notFound(_req: Request, res: Response): void {
    res.status(404).json({ msg: "Not found" });
}
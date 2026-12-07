import { Request, Response, NextFunction } from "express";

export class HttpError extends Error {
    readonly status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

function isBadJson(error: unknown): boolean {
    return typeof error === "object" && error !== null && "type" in error && error.type === "entity.parse.failed";
}

export function errorHandler(error: unknown, _req: Request, res: Response, next: NextFunction): void {
    if (res.headersSent) {
        next(error);
        return;
    }

    // Erreur prévue, lancée par une route
    if (error instanceof HttpError) {
        res.status(error.status).json({ msg: error.message });
        return;
    }

    if (isBadJson(error)) {
        res.status(400).json({ msg: "Bad parameter" });
        return;
    }

    // Erreur imprévue (DB, bug) : détail dans les logs seulement
    console.error(error);
    res.status(500).json({ msg: "Internal server error" });
}
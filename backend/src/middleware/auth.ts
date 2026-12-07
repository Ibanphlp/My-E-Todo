import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { SECRET } from "../config/env";

export function auth(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;

    // If there is no token in the headers section
    if (!authHeader) {
        res.status(401).json({ msg: "No token, authorization denied" });
        return;
    }

    // Removing the "Bearer" text sent by the front
    const splitToken = authHeader.split(" ");
    const justToken = splitToken[1];

    // Verifying if the token is valid (expiration and signature)
    try {
        const payload = jwt.verify(justToken, SECRET) as { id: number }; // Specify to TS that the id contained in the playload is a number
        res.locals.userId = payload.id;
        next();
    } catch {
        res.status(401).json({ msg: "Token is not valid" });
    }
}
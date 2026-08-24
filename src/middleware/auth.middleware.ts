import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
    throw new Error("JWT_SECRET is not set");
}

export const authenticate = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError("Authentication required", 401);
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        throw new AppError("Authentication required", 401);
    }

    try {
        const payload = jwt.verify(token, jwtSecret);

        if (typeof payload === "string" || !payload.sub) {
            throw new AppError("Invalid authentication token", 401);
        }

        const organizationId = payload.organizationId;

        if (
            typeof organizationId !== "number"
        ) {
            throw new AppError("Invalid authentication token", 401);
        }

        req.userId = Number(payload.sub);
        req.organizationId = organizationId;

        next();
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }

        throw new AppError("Invalid or expired token", 401);
    }
};
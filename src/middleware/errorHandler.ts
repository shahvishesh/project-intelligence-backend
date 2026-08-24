import type{ Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError.js";

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err);

  const statusCode =
    err instanceof AppError ? err.statusCode : 500;

  return res.status(statusCode).json({
    message: err.message,
  });
};
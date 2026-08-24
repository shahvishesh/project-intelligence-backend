import type { Request, Response } from "express";
import { registerUser } from "../services/auth.service.js";
import type { RegisterRequest } from "../types/auth.types.js";

export const register = async (req: Request, res: Response) => {
   const data = req.body as RegisterRequest;

  const result = await registerUser(data);

  return res.status(201).json({
    message: "Registration successful",
    data: result,
  });
};
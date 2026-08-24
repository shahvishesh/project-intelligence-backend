import type { Request, Response } from "express";
import { registerUser, loginUser, refreshAccessToken, logoutUser } from "../services/auth.service.js";
import type { LoginRequest, LogoutRequest, RefreshTokenRequest, RegisterRequest } from "../types/auth.types.js";

export const register = async (req: Request, res: Response) => {
  const data = req.body as RegisterRequest;

  const result = await registerUser(data);

  return res.status(201).json({
    message: "Registration successful",
    data: result,
  });
};

export const login = async (req: Request, res: Response) => {
  const data = req.body as LoginRequest;

  const result = await loginUser(data);

  return res.status(200).json({
    message: "Login successful",
    data: result,
  });
};

export const refresh = async (req: Request, res: Response) => {
  const data = req.body as RefreshTokenRequest;

  const result = await refreshAccessToken(data);

  return res.status(200).json({
    message: "Token refreshed successfully",
    data: result,
  });
};

export const logout = async (req: Request, res: Response) => {
  const data = req.body as LogoutRequest;

  await logoutUser(data, req.userId);

  return res.status(200).json({
    message: "Logout successful",
  });
};
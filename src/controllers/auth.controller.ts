import type { Request, Response } from 'express';
import {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  getCurrentUser,
} from '../services/auth.service.js';
import type {
  LoginRequest,
  LogoutRequest,
  RefreshTokenRequest,
  RegisterRequest,
} from '../types/auth.types.js';

export const register = async (req: Request, res: Response) => {
  const data = req.body as RegisterRequest;

  const result = await registerUser(data);

  return res.status(201).json({
    message: 'Registration successful',
    data: result,
  });
};

export const login = async (req: Request, res: Response) => {
  const result = await loginUser(req.body);

  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(200).json({
    message: 'Login successful',
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
};

export const refresh = async (req: Request, res: Response) => {
  const data: RefreshTokenRequest = {
    refreshToken: req.cookies.refreshToken,
  };

  const result = await refreshAccessToken(data);

  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(200).json({
    message: 'Token refreshed successfully',
    data: {
      accessToken: result.accessToken,
    },
  });
};

export const logout = async (req: Request, res: Response) => {
  const refreshToken = req.cookies.refreshToken;

  await logoutUser(refreshToken, req.userId);

  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });

  return res.status(200).json({
    message: 'Logout successful',
  });
};

export const me = async (req: Request, res: Response) => {
  const user = await getCurrentUser(req.userId);

  return res.status(200).json({
    message: 'Authenticated user fetched successfully',
    data: user,
  });
};

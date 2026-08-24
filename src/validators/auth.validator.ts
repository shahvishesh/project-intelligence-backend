import { z } from "zod";

export const registerSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, { error: "Name is required" }),

    email: z
        .string()
        .trim()
        .pipe(
            z.email({ error: "Invalid email address" })
        ),

    password: z
        .string()
        .min(8, { error: "Password must be at least 8 characters" }),

    organizationName: z
        .string()
        .trim()
        .min(1, { error: "Organization name is required" }),
});

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .pipe(
            z.email({ error: "Invalid email address" })
        ),

    password: z
        .string()
        .min(1, "Password is required"),
});

export const refreshTokenSchema = z.object({
    refreshToken: z.string().min(1, "Refresh token is required"),
});

export const logoutSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});
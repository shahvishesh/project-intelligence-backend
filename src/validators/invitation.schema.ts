import { z } from "zod";

export const createInvitationSchema = z.object({
    email: z
        .string()
        .trim()
        .pipe(z.email({ error: "Invalid email address" })),

    roles: z
        .array(
            z.enum([
                "SYSTEM_ADMIN",
                "ORG_ADMIN",
                "ORG_MEMBER",
            ])
        )
        .min(1),
});

export const acceptInvitationSchema = z.object({
    token: z.string().min(1),

    name: z.string().min(2),

    password: z.string().min(6),
});
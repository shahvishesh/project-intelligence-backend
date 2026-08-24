import argon2 from "argon2";
import prisma from "../config/prisma.js";
import type { RegisterRequest } from "../types/auth.types.js";
import { AppError } from "../utils/AppError.js";

export const registerUser = async (data: RegisterRequest) => {
    const { name, email, password, organizationName } = data;

    const existingUser = await prisma.user.findUnique({
        where: {
            email,
        },
    });

    if (existingUser) {
        throw new AppError(
            "User with this email already exists",
            409
        );
    }

    const passwordHash = await argon2.hash(password);

    const result = await prisma.$transaction(async (tx) => {
        const organization = await tx.organization.create({
            data: {
                name: organizationName,
            },
        });

        const systemRole = await tx.systemRole.findUnique({
            where: {
                name: "SYSTEM_ADMIN",
            },
        });

        if (!systemRole) {
            throw new AppError(
                "Initial system role not found",
                500
            );
        }

        const user = await tx.user.create({
            data: {
                name,
                email,
                passwordHash,
                organizationId: organization.id,
            },
        });

        await tx.userSystemRole.create({
            data: {
                userId: user.id,
                systemRoleId: systemRole.id,
            },
        });

        return {
            user,
            organization,
        };
    });

    return {
        user: {
            id: result.user.id,
            name: result.user.name,
            email: result.user.email,
        },
        organization: {
            id: result.organization.id,
            name: result.organization.name,
        },
    };
};
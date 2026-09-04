import argon2 from "argon2";
import prisma from "../config/prisma.js";
import type { LoginRequest, LogoutRequest, RefreshTokenRequest, RegisterRequest } from "../types/auth.types.js";
import { AppError } from "../utils/AppError.js";
import { generateAccessToken } from "../utils/jwt.js";
import { generateRefreshToken, hashRefreshToken } from "../utils/refreshToken.js";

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

export const loginUser = async (data: LoginRequest) => {
    const { email, password } = data;

    const user = await prisma.user.findUnique({
        where: {
            email,
        },
    });

    if (!user || !user.isActive) {
        throw new AppError("Invalid email or password", 401);
    }

    const passwordValid = await argon2.verify(
        user.passwordHash,
        password
    );

    if (!passwordValid) {
        throw new AppError("Invalid email or password", 401);
    }

    const accessToken = generateAccessToken(
        user.id,
        user.organizationId
    );

    const { token, tokenHash } = generateRefreshToken();

    await prisma.refreshToken.create({
        data: {
            tokenHash,
            userId: user.id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
    });

    return {
        accessToken,
        refreshToken: token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            organizationId: user.organizationId,
        },
    };
};

export const refreshAccessToken = async (data: RefreshTokenRequest) => {
    const tokenHash = hashRefreshToken(data.refreshToken);

    const refreshToken = await prisma.refreshToken.findUnique({
        where: {
            tokenHash,
        },
        include: {
            user: true,
        },
    });

    if (!refreshToken) {
        throw new AppError("Invalid refresh token", 401);
    }

    if (refreshToken.revokedAt) {
        throw new AppError("Invalid refresh token", 401);
    }

    if (refreshToken.expiresAt <= new Date()) {
        throw new AppError("Invalid refresh token", 401);
    }

    if (!refreshToken.user.isActive) {
        throw new AppError("Invalid refresh token", 401);
    }

    const accessToken = generateAccessToken(
        refreshToken.user.id,
        refreshToken.user.organizationId
    );

    const {
        token: newRefreshToken,
        tokenHash: newRefreshTokenHash,
    } = generateRefreshToken();

    await prisma.$transaction(async (tx) => {
        await tx.refreshToken.update({
            where: {
                id: refreshToken.id,
            },
            data: {
                revokedAt: new Date(),
            },
        });

        await tx.refreshToken.create({
            data: {
                tokenHash: newRefreshTokenHash,
                userId: refreshToken.user.id,
                expiresAt: new Date(
                    Date.now() + 7 * 24 * 60 * 60 * 1000
                ),
            },
        });
    });

    return {
        accessToken,
        refreshToken: newRefreshToken,
    };
};

export const logoutUser = async (
    refreshToken: string,
    userId: number
) => {
    const tokenHash = hashRefreshToken(refreshToken);

    const refreshTokenRecord = await prisma.refreshToken.findUnique({
        where: {
            tokenHash,
        },
    });

    if (!refreshTokenRecord || refreshTokenRecord.userId !== userId) {
        throw new AppError("Invalid refresh token", 401);
    }

    if (refreshTokenRecord.revokedAt) {
        return;
    }

    await prisma.refreshToken.update({
        where: {
            id: refreshTokenRecord.id,
        },
        data: {
            revokedAt: new Date(),
        },
    });
};

export const getCurrentUser = async (userId: number) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            id: true,
            name: true,
            email: true,

            organization: {
                select: {
                    id: true,
                    name: true,
                },
            },

            systemRoles: {
                select: {
                    systemRole: {
                        select: {
                            id: true,
                            name: true,

                            systemRolePermissions: {
                                select: {
                                    permission: {
                                        select: {
                                            name: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const systemRoles = user.systemRoles.map(
        ({ systemRole }) => ({
            id: systemRole.id,
            name: systemRole.name,
        })
    );

    const systemPermissions = [
        ...new Set(
            user.systemRoles.flatMap(
                ({ systemRole }) =>
                    systemRole.systemRolePermissions.map(
                        ({ permission }) => permission.name
                    )
            )
        ),
    ];

    return {
        id: user.id,
        name: user.name,
        email: user.email,
        organization: user.organization,
        systemRoles,
        systemPermissions,
    };
};

import jwt from "jsonwebtoken";

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error("JWT_SECRET is not set");
}

export const generateAccessToken = (
  userId: number,
  organizationId: number
) => {
  return jwt.sign(
    {
      organizationId,
    },
    jwtSecret,
    {
      subject: userId.toString(),
      expiresIn: "15m",
    }
  );
};
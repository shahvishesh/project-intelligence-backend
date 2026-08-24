import crypto from "node:crypto";

export const generateRefreshToken = () => {
  const token = crypto.randomBytes(64).toString("hex");

  return {
    token,
    tokenHash: hashRefreshToken(token),
  };
};

export const hashRefreshToken = (token: string) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};
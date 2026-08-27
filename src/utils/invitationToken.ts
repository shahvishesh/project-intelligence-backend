import crypto from "node:crypto";

export const generateInvitationToken = () => {
  const token = crypto.randomBytes(32).toString("hex");

  return {
    token,
    tokenHash: hashInvitationToken(token),
  };
};

export const hashInvitationToken = (token: string) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}
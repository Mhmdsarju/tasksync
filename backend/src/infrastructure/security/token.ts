import { randomBytes, randomUUID, createHash, timingSafeEqual } from "node:crypto";

export const generateSessionId = (): string => {
  return randomUUID();
};

export const generateRefreshToken = (): string => {
  return randomBytes(64).toString("hex");
};

export const hashToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};

export const compareTokenHash = (token: string, storedHash: string): boolean => {
  const incomingHash = Buffer.from(hashToken(token), "hex");

  const existingHash = Buffer.from(storedHash, "hex");

  if (incomingHash.length !== existingHash.length) {
    return false;
  }

  return timingSafeEqual(incomingHash, existingHash);
};

import { config } from "../../config/env.js";

import {
  generateSessionId,
  generateRefreshToken,
  hashToken,
  compareTokenHash,
} from "../../infrastructure/security/token.js";

import { AppError } from "../../shared/errors/app-error.js";
import { ErrorCode } from "../../shared/errors/error-codes.js";
import { ErrorMessages } from "../../shared/constants/error-messages.js";
import { HttpStatusCode } from "../../shared/constants/http-status.js";

import type { ISessionRepository } from "./session.repository.interface.js";
import type { ISessionService } from "./session.service.interface.js";

import type { ISession, ICreateSession, ISessionResult } from "./session.types.js";

export class SessionService implements ISessionService {
  constructor(private readonly sessionRepository: ISessionRepository) {}

  async createSession(data: ICreateSession): Promise<ISessionResult> {
    const sessionId = generateSessionId();
    const refreshToken = generateRefreshToken();

    const now = new Date();

    const expiresAt = new Date(now.getTime() + config.refreshTokenTTL * 1000);

    const session: ISession = {
      id: sessionId,
      userId: data.userId,
      refreshTokenHash: hashToken(refreshToken),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    await this.sessionRepository.create(session, config.refreshTokenTTL);

    return {
      sessionId,
      userId: data.userId,
      refreshToken: `${sessionId}.${refreshToken}`,
      expiresAt:session.expiresAt,
    };
  }

  async refreshSession(refreshToken: string): Promise<ISessionResult> {
    const { sessionId, token } = this.parseRefreshToken(refreshToken);

    const session = await this.sessionRepository.findById(sessionId);

    if (!session || this.isExpired(session)) {
      throw new AppError(
        ErrorMessages.SESSION_EXPIRED,
        HttpStatusCode.UNAUTHORIZED,
        ErrorCode.SESSION_EXPIRED,
      );
    }

    const tokenHash = hashToken(token);

    if (!compareTokenHash(tokenHash, session.refreshTokenHash)) {
      throw this.invalidRefreshTokenError();
    }

    const newRefreshToken = generateRefreshToken();

    const updatedSession: ISession = {
      ...session,
      refreshTokenHash: hashToken(newRefreshToken),
      updatedAt: new Date().toISOString(),
    };

    const rotated = await this.sessionRepository.rotate(updatedSession, session.refreshTokenHash);

    if (!rotated) {
      throw this.invalidRefreshTokenError();
    }

    return {
      sessionId: session.id,
      userId: session.userId,
      refreshToken: `${session.id}.${newRefreshToken}`,
      expiresAt:session.expiresAt,
    };
  }

  async validateSession(sessionId: string, userId: string): Promise<boolean> {
    const session = await this.sessionRepository.findById(sessionId);

    if (!session) {
      return false;
    }

    return session.userId === userId && !this.isExpired(session);
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.sessionRepository.delete(sessionId);
  }

  private parseRefreshToken(refreshToken: string): { sessionId: string; token: string } {
    const parts = refreshToken.split(".");

    const [sessionId, token] = parts;

    if (
      parts.length !== 2 ||
      !sessionId ||
      !token ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(sessionId) ||
      !/^[a-f0-9]{128}$/.test(token)
    ) {
      throw this.invalidRefreshTokenError();
    }

    return { sessionId, token };
  }

  private isExpired(session: ISession): boolean {
    const expiresAt = Date.parse(session.expiresAt);

    return !Number.isFinite(expiresAt) || expiresAt <= Date.now();
  }

  private invalidRefreshTokenError(): AppError {
    return new AppError(
      ErrorMessages.INVALID_REFRESH_TOKEN,
      HttpStatusCode.UNAUTHORIZED,
      ErrorCode.INVALID_REFRESH_TOKEN,
    );
  }
}

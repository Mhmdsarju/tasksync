import type { IUserService } from "../users/user.service.interface.js";
import type { ISessionService } from "../sessions/session.service.interface.js";
import type { IAuthService } from "./auth.service.interface.js";

import type { IUser } from "../users/user.types.js";
import type { ISessionResult } from "../sessions/session.types.js";

import type { IRegisterData, ILoginData, IAuthResult } from "./auth.types.js";

import { hashPassword, comparePassword } from "../../infrastructure/security/password.js";

import { generateAccessToken } from "../../infrastructure/security/jwt.js";

import { AppError } from "../../shared/errors/app-error.js";
import { ErrorCode } from "../../shared/errors/error-codes.js";
import { ErrorMessages } from "../../shared/constants/error-messages.js";
import { HttpStatusCode } from "../../shared/constants/http-status.js";
import type { ISocketService } from "../../infrastructure/socket/socket.interface.js";

export class AuthService implements IAuthService {
  constructor(
    private readonly userService: IUserService,
    private readonly sessionService: ISessionService,
    private readonly socketService: ISocketService,
  ) {}

  async register(data: IRegisterData): Promise<IAuthResult> {
    const passwordHash = await hashPassword(data.password);

    const user = await this.userService.createUser({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    const session = await this.sessionService.createSession({
      userId: user.id,
    });

    return this.buildAuthResult(user, session);
  }

  async login(data: ILoginData): Promise<IAuthResult> {
    const user = await this.userService.findUserForAuthentication(data.email);

    if (!user) {
      throw this.invalidCredentialsError();
    }

    const isPasswordValid = await comparePassword(data.password, user.passwordHash);

    if (!isPasswordValid) {
      throw this.invalidCredentialsError();
    }

    const session = await this.sessionService.createSession({
      userId: user.id,
    });

    const safeUser: IUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return this.buildAuthResult(safeUser, session);
  }

  async refresh(refreshToken: string): Promise<IAuthResult> {
    const session = await this.sessionService.refreshSession(refreshToken);

    const user = await this.userService.getUserById(session.userId);

    return this.buildAuthResult(user, session);
  }

  async logout(sessionId: string): Promise<void> {
    await this.sessionService.revokeSession(sessionId);

    this.socketService.disconnectSession(sessionId);
  }

  async getMe(userId: string): Promise<IUser> {
    return this.userService.getUserById(userId);
  }

  private buildAuthResult(user: IUser, session: ISessionResult): IAuthResult {
    const accessToken = generateAccessToken({
      userId: user.id,
      sessionId: session.sessionId,
    });

    return {
      user,
      accessToken,
      refreshToken: session.refreshToken,
      refreshTokenExpiresAt: session.expiresAt,
    };
  }

  private invalidCredentialsError(): AppError {
    return new AppError(
      ErrorMessages.INVALID_EMAIL_OR_PASSWORD,
      HttpStatusCode.UNAUTHORIZED,
      ErrorCode.INVALID_CREDENTIALS,
    );
  }
}

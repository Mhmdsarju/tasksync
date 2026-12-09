import type { ICreateSession, ISessionResult } from "./session.types.js";

export interface ISessionService {
  createSession(data: ICreateSession): Promise<ISessionResult>;

  refreshSession(refreshToken: string): Promise<ISessionResult>;

  validateSession(sessionId: string, userId: string): Promise<boolean>;

  revokeSession(sessionId: string): Promise<void>;
}

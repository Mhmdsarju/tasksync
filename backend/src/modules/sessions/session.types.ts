export interface ISession {
  id: string;
  userId: string;
  refreshTokenHash: string;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

export interface ICreateSession {
  userId: string;
}

export interface ISessionResult {
  sessionId: string;
  userId: string;
  refreshToken: string;
  expiresAt: string;
}
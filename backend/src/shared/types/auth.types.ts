export interface AuthenticatedUser {
  userId: string;
  sessionId: string;
}

export interface AccessTokenPayload extends AuthenticatedUser {
  type: "access";
  exp: number;
}
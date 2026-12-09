import type { ISession } from "./session.types.js";

export interface ISessionRepository {
  create(session: ISession, ttl: number): Promise<void>;
  findById(sessionId: string): Promise<ISession | null>;
  exists(sessionId: string): Promise<boolean>;
  rotate(session: ISession, expectedTokenHash: string): Promise<boolean>;
  delete(sessionId: string): Promise<void>;
}

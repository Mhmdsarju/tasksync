import { SessionRepository } from "./session.repository.js";
import { SessionService } from "./session.service.js";

import type { ISessionRepository } from "./session.repository.interface.js";
import type { ISessionService } from "./session.service.interface.js";

const sessionRepository: ISessionRepository = new SessionRepository();

export const sessionService: ISessionService = new SessionService(sessionRepository);

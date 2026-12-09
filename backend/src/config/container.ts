import { sessionService } from "../modules/sessions/session.module.js";

import { createAuthMiddleware } from "../shared/middlewares/auth.middleware.js";

export const authenticate = createAuthMiddleware(sessionService);
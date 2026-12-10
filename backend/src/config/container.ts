import { sessionService } from "../modules/sessions/session.module.js";
import { createAuthMiddleware } from "../shared/middlewares/auth.middleware.js";
import { SocketService } from "../infrastructure/socket/socket.service.js";

export const authenticate = createAuthMiddleware(sessionService);
export const socketService = new SocketService();
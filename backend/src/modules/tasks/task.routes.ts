import { Router } from "express";
import type { RequestHandler } from "express";

import type { TaskController } from "./task.controller.js";

import { validate } from "../../shared/middlewares/validate.middleware.js";

import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  taskQuerySchema,
} from "./task.validation.js";

export function createTaskRoutes(
  taskController: TaskController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  // Protect all task endpoints
  router.use(authenticate);

  router.post("/", validate({ body: createTaskSchema }), taskController.createTask);

  router.get("/", validate({ query: taskQuerySchema }), taskController.getTasks);

  router.get("/:id", validate({ params: taskIdSchema }), taskController.getTaskById);

  router.patch(
    "/:id",
    validate({
      params: taskIdSchema,
      body: updateTaskSchema,
    }),
    taskController.updateTask,
  );

  router.delete("/:id", validate({ params: taskIdSchema }), taskController.deleteTask);

  return router;
}

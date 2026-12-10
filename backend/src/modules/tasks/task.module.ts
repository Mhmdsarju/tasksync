import { TaskRepository } from "./task.repository.js";
import { TaskService } from "./task.service.js";
import { TaskController } from "./task.controller.js";

import type { ITaskRepository } from "./task.repository.interface.js";
import type { ITaskService } from "./task.service.interface.js";

import { createTaskRoutes } from "./task.routes.js";

import { authenticate, socketService } from "../../config/container.js";

const taskRepository: ITaskRepository = new TaskRepository();

const taskService: ITaskService = new TaskService(taskRepository, socketService);

const taskController = new TaskController(taskService);

export const taskRouter = createTaskRoutes(taskController, authenticate);

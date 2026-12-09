import type { Request, Response } from "express";

import type { ITaskService } from "./task.service.interface.js";

import type { ICreateTask, IUpdateTask, ITaskQuery } from "./task.types.js";

import { ResponseHandler } from "../../shared/handlers/response.handler.js";
import { SuccessMessages } from "../../shared/constants/success-messages.js";
import { HttpStatusCode } from "../../shared/constants/http-status.js";

import { getAuthenticatedUser } from "../../shared/utils/auth.utils.js";

export class TaskController {
  constructor(private readonly taskService: ITaskService) {}

  createTask = async (req: Request, res: Response): Promise<void> => {
    const { userId } = getAuthenticatedUser(req);

    const data = res.locals.validated.body as ICreateTask;

    const task = await this.taskService.createTask(userId, data);

    ResponseHandler.success(res, SuccessMessages.TASK_CREATED, task, HttpStatusCode.CREATED);
  };

  getTasks = async (req: Request, res: Response): Promise<void> => {
    const { userId } = getAuthenticatedUser(req);

    const query = res.locals.validated.query as ITaskQuery;

    const result = await this.taskService.getTasks(userId, query);

    ResponseHandler.success(res, SuccessMessages.TASKS_FETCHED, result);
  };

  getTaskById = async (req: Request, res: Response): Promise<void> => {
    const { userId } = getAuthenticatedUser(req);

    const { id } = res.locals.validated.params as {
      id: string;
    };

    const task = await this.taskService.getTaskById(userId, id);

    ResponseHandler.success(res, SuccessMessages.TASK_FETCHED, task);
  };

  updateTask = async (req: Request, res: Response): Promise<void> => {
    const { userId } = getAuthenticatedUser(req);

    const { id } = res.locals.validated.params as {
      id: string;
    };

    const data = res.locals.validated.body as IUpdateTask;

    const task = await this.taskService.updateTask(userId, id, data);

    ResponseHandler.success(res, SuccessMessages.TASK_UPDATED, task);
  };

  deleteTask = async (req: Request, res: Response): Promise<void> => {
    const { userId } = getAuthenticatedUser(req);

    const { id } = res.locals.validated.params as {
      id: string;
    };

    await this.taskService.deleteTask(userId, id);

    ResponseHandler.success(res, SuccessMessages.TASK_DELETED);
  };
}

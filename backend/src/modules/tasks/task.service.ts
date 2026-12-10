import type { ITaskService } from "./task.service.interface.js";
import type { ITaskRepository } from "./task.repository.interface.js";

import type { ITask, ICreateTask, IUpdateTask, ITaskQuery, IPaginatedTasks } from "./task.types.js";

import { TaskMapper } from "./task.mapper.js";

import { AppError } from "../../shared/errors/app-error.js";
import { ErrorCode } from "../../shared/errors/error-codes.js";
import { ErrorMessages } from "../../shared/constants/error-messages.js";
import { HttpStatusCode } from "../../shared/constants/http-status.js";

import { getPaginationParams, getPaginationMeta } from "../../shared/utils/pagination.js";
import type { ISocketService } from "../../infrastructure/socket/socket.interface.js";

export class TaskService implements ITaskService {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly socketService: ISocketService,
  ) {}

  async createTask(userId: string, data: ICreateTask): Promise<ITask> {
    const taskData = TaskMapper.toDB(userId, data);

    const document = await this.taskRepository.create(taskData);

    const task = TaskMapper.fromDB(document);

    this.socketService.emitTaskCreated(userId, task);

    return task;
  }

  async getTaskById(userId: string, taskId: string): Promise<ITask> {
    this.validateTaskId(taskId);

    const task = await this.taskRepository.findByIdAndUserId(taskId, userId);

    if (!task) {
      throw this.taskNotFoundError();
    }

    return TaskMapper.fromDB(task);
  }

  async getTasks(userId: string, query: ITaskQuery): Promise<IPaginatedTasks> {
    const { page, limit } = getPaginationParams(query.page, query.limit);

    const { tasks, totalItems } = await this.taskRepository.findAllByUserId(userId, {
      ...query,
      page,
      limit,
    });

    return {
      tasks: tasks.map((task) => TaskMapper.fromDB(task)),
      pagination: getPaginationMeta(totalItems, page, limit),
    };
  }

  async updateTask(userId: string, taskId: string, data: IUpdateTask): Promise<ITask> {
    this.validateTaskId(taskId);

    const updateData = TaskMapper.toUpdateDB(data);

    if (Object.keys(updateData).length === 0) {
      throw new AppError(
        ErrorMessages.BAD_REQUEST,
        HttpStatusCode.BAD_REQUEST,
        ErrorCode.BAD_REQUEST,
      );
    }

    const document = await this.taskRepository.updateByIdAndUserId(taskId, userId, updateData);

    if (!document) {
      throw this.taskNotFoundError();
    }

    const task = TaskMapper.fromDB(document);

    this.socketService.emitTaskUpdated(userId, task);

    return task;
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    this.validateTaskId(taskId);

    const isDeleted = await this.taskRepository.deleteByIdAndUserId(taskId, userId);

    if (!isDeleted) {
      throw this.taskNotFoundError();
    }

    this.socketService.emitTaskDeleted(userId, taskId);
  }

  private validateTaskId(taskId: string): void {
    if (!/^[a-fA-F0-9]{24}$/.test(taskId)) {
      throw new AppError(
        ErrorMessages.INVALID_TASK_ID,
        HttpStatusCode.BAD_REQUEST,
        ErrorCode.INVALID_TASK_ID,
      );
    }
  }

  private taskNotFoundError(): AppError {
    return new AppError(
      ErrorMessages.TASK_NOT_FOUND,
      HttpStatusCode.NOT_FOUND,
      ErrorCode.TASK_NOT_FOUND,
    );
  }
}

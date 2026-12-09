import type { Model, HydratedDocument } from "mongoose";
import type { IBaseRepository } from "../../../shared/interfaces/base-repository.interface.js";

export abstract class BaseRepository<T extends object> implements IBaseRepository<
  T,
  HydratedDocument<T>
> {
  constructor(protected readonly model: Model<T>) {}

  async create(data: Partial<T>): Promise<HydratedDocument<T>> {
    return this.model.create(data);
  }

  async findById(id: string): Promise<HydratedDocument<T> | null> {
    return this.model.findById(id).exec();
  }

  async findAll(): Promise<HydratedDocument<T>[]> {
    return this.model.find().exec();
  }

  async update(id: string, data: Partial<T>): Promise<HydratedDocument<T> | null> {
    return this.model
      .findByIdAndUpdate(
        id,
        { $set: data },
        {
          returnDocument: "after",
          runValidators: true,
        },
      )
      .exec();
  }

  async delete(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id).exec();
  }
}

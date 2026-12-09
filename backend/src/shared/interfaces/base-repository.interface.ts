export interface IBaseRepository<T, TResult = T> {
  create(data: Partial<T>): Promise<TResult>;

  findById(id: string): Promise<TResult | null>;

  findAll(): Promise<TResult[]>;

  update(id: string, data: Partial<T>): Promise<TResult | null>;

  delete(id: string): Promise<void>;
}

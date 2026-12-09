export const PaginationDefaults = {
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 100,
} as const;

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export const getPaginationParams = (
  page: number = PaginationDefaults.PAGE,
  limit: number = PaginationDefaults.LIMIT,
): PaginationParams => {
  const currentPage = Number.isSafeInteger(page) ? Math.max(1, page) : PaginationDefaults.PAGE;

  const currentLimit = Number.isSafeInteger(limit)
    ? Math.min(Math.max(1, limit), PaginationDefaults.MAX_LIMIT)
    : PaginationDefaults.LIMIT;

  return {
    page: currentPage,
    limit: currentLimit,
    skip: (currentPage - 1) * currentLimit,
  };
};

export const getPaginationMeta = (
  totalItems: number,
  page: number,
  limit: number,
): PaginationMeta => {
  const totalPages = Math.ceil(totalItems / limit);

  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
};

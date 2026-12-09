import type { RequestHandler } from "express";
import type { ZodType } from "zod";

interface ValidationSchema {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

export const validate = (schemas: ValidationSchema): RequestHandler => {
  return async (req, res, next): Promise<void> => {
    const validated: Record<string, unknown> = {};

    if (schemas.body) {
      validated.body = await schemas.body.parseAsync(req.body);
    }

    if (schemas.query) {
      validated.query = await schemas.query.parseAsync(req.query);
    }

    if (schemas.params) {
      validated.params = await schemas.params.parseAsync(req.params);
    }

    res.locals.validated = validated;

    next();
  };
};

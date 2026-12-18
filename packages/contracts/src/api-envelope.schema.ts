import { z } from "zod";

export const apiMetaSchema = z.object({
  requestId: z.string().min(1),
});

export const apiErrorSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  details: z.unknown().optional(),
});

export const apiFailureSchema = z.object({
  success: z.literal(false),
  error: apiErrorSchema,
  meta: apiMetaSchema.optional(),
});

export function apiSuccessSchema<TSchema extends z.ZodTypeAny>(dataSchema: TSchema) {
  return z.object({
    success: z.literal(true),
    data: dataSchema,
    meta: apiMetaSchema.optional(),
  });
}

export function apiResponseSchema<TSchema extends z.ZodTypeAny>(dataSchema: TSchema) {
  return z.discriminatedUnion("success", [apiSuccessSchema(dataSchema), apiFailureSchema]);
}

export interface ApiMeta {
  requestId: string;
}

export interface ApiSuccess<TData> {
  success: true;
  data: TData;
  meta?: ApiMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiFailure {
  success: false;
  error: ApiError;
  meta?: ApiMeta;
}

export type ApiResponse<TData> = ApiSuccess<TData> | ApiFailure;

export function createApiSuccess<TData>(data: TData, requestId: string): ApiSuccess<TData> {
  return { success: true, data, meta: { requestId } };
}

export function createApiFailure(
  code: string,
  message: string,
  requestId: string,
  details?: unknown,
): ApiFailure {
  return {
    success: false,
    error: details === undefined ? { code, message } : { code, message, details },
    meta: { requestId },
  };
}

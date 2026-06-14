export interface ApiSuccessResponse<T = unknown> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors: string[];
}

export function successResponse<T>(data: T, message = 'Success'): ApiSuccessResponse<T> {
  return { success: true, message, data };
}

export function errorResponse(message: string, errors: string[] = []): ApiErrorResponse {
  return { success: false, message, errors };
}

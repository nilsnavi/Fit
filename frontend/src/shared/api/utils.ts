import { AxiosError, AxiosResponse } from 'axios';

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  timestamp: string;
  path: string;
}

interface ApiErrorField {
  field: string;
  errors: string[];
}

interface ApiErrorPayload {
  statusCode?: number;
  message?: string | string[];
  errors?: ApiErrorField[];
}

interface ApiErrorResponse {
  success?: false;
  error?: ApiErrorPayload;
}

export function unwrapApiData<T>(payload: unknown): T {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'success' in payload &&
    'data' in payload
  ) {
    return (payload as ApiSuccessResponse<T>).data;
  }

  return payload as T;
}

export function unwrapAxiosData<T>(response: AxiosResponse<ApiSuccessResponse<T> | T>): T {
  return unwrapApiData<T>(response.data);
}

export function extractApiErrorMessage(error: unknown, fallbackMessage: string): string {
  const axiosError = error as AxiosError<ApiErrorResponse>;
  const payload = axiosError.response?.data;
  const errorPayload = payload?.error;

  if (!errorPayload) {
    return fallbackMessage;
  }

  if (Array.isArray(errorPayload.message) && errorPayload.message.length > 0) {
    return errorPayload.message.join(', ');
  }

  if (typeof errorPayload.message === 'string' && errorPayload.message.trim().length > 0) {
    return errorPayload.message;
  }

  if (Array.isArray(errorPayload.errors) && errorPayload.errors.length > 0) {
    const firstFieldError = errorPayload.errors[0];
    if (firstFieldError.errors.length > 0) {
      return firstFieldError.errors[0];
    }
  }

  return fallbackMessage;
}

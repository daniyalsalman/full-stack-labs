import { ApiError } from '../api/client';

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    if (error.name === 'AbortError' || error.name === 'CanceledError') {
      return 'The request was cancelled.';
    }
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}

export function getErrorDetails(error: unknown): string[] {
  return error instanceof ApiError ? error.details : [];
}

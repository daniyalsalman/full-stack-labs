import axios, { type AxiosInstance } from 'axios';
import type {
  CartItem,
  CheckoutPayload,
  CheckoutResponse,
  LoginPayload,
  LoginResponse,
  MessageResponse,
  Product,
  SignupPayload,
} from '../types/api';

const DEFAULT_TIMEOUT_MS = 15_000;
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL?.trim() || '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;
  readonly details: string[];

  constructor(message: string, status: number, details: string[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

interface ErrorBody {
  message?: string | string[];
  error?: string;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

function parseErrorBody(body: unknown): { message: string; details: string[] } {
  if (typeof body === 'object' && body !== null) {
    const record = body as ErrorBody;
    if (Array.isArray(record.message) && record.message.length > 0) {
      return {
        message: 'Please check the information you entered.',
        details: record.message.map((entry) => String(entry)),
      };
    }
    if (typeof record.message === 'string' && record.message.trim()) {
      return { message: record.message.trim(), details: [] };
    }
    if (typeof record.error === 'string' && record.error.trim()) {
      return { message: record.error.trim(), details: [] };
    }
  }
  return { message: '', details: [] };
}

function fallbackMessageForStatus(status: number): string {
  switch (status) {
    case 400:
      return 'Some of the information you entered is invalid.';
    case 401:
      return 'Your email or password is incorrect.';
    case 404:
      return 'We could not find what you were looking for.';
    case 409:
      return 'That record already exists.';
    case 413:
      return 'The request is too large.';
    case 415:
      return 'The request format is not supported.';
    default:
      return status >= 500
        ? 'The store server ran into a problem. Please try again.'
        : 'The request could not be completed.';
  }
}

const http: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: DEFAULT_TIMEOUT_MS,
  headers: { Accept: 'application/json' },
});

function toApiError(error: unknown): unknown {
  if (error instanceof ApiError) {
    return error;
  }
  if (axios.isCancel(error)) {
    return error;
  }
  if (axios.isAxiosError(error)) {
    if (error.response) {
      const { status, data } = error.response;
      const parsed = parseErrorBody(data);
      return new ApiError(
        parsed.message || fallbackMessageForStatus(status),
        status,
        parsed.details,
      );
    }
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError('The server took too long to respond. Please try again.', 0);
    }
    return new ApiError(
      'Cannot reach the store server. Make sure the backend is running and try again.',
      0,
    );
  }
  return error;
}

http.interceptors.response.use(
  (response) => {
    const contentType = String(response.headers['content-type'] ?? '');
    if (!contentType.includes('application/json') || response.data === '' || response.data == null) {
      return Promise.reject(
        new ApiError('The server returned an unexpected response. Please try again.', response.status),
      );
    }
    return response;
  },
  (error: unknown) => Promise.reject(toApiError(error)),
);

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = options;
  const response = await http.request<T>({ url: path, method, data: body, signal });
  return response.data;
}

export const api = {
  getProducts: (signal?: AbortSignal) => request<Product[]>('/index', { signal }),
  getCart: (signal?: AbortSignal) => request<CartItem[]>('/cart', { signal }),
  addToCart: (productId: string) =>
    request<CartItem[]>('/cart', { method: 'POST', body: { productId } }),
  updateCartItem: (productId: string, quantity: number) =>
    request<CartItem[]>('/cart', { method: 'PATCH', body: { productId, quantity } }),
  removeFromCart: (productId: string) =>
    request<CartItem[]>(`/cart/${encodeURIComponent(productId)}`, { method: 'DELETE' }),
  login: (payload: LoginPayload) =>
    request<LoginResponse>('/login', { method: 'POST', body: payload }),
  signup: (payload: SignupPayload) =>
    request<MessageResponse>('/signup', { method: 'POST', body: payload }),
  checkout: (payload: CheckoutPayload) =>
    request<CheckoutResponse>('/checkout', { method: 'POST', body: payload }),
};

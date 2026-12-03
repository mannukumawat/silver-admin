import { AxiosError } from 'axios';

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
  [key: string]: unknown;
}

export const buildQueryString = (params: Record<string, unknown>): string => {
  const filtered = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== '',
  );
  if (!filtered.length) return '';
  return '?' + new URLSearchParams(filtered.map(([k, v]) => [k, String(v)])).toString();
};

export interface ApiErrorDetails {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}

export const handleApiError = (error: unknown): ApiErrorDetails => {
  const axiosError = error as AxiosError<{
    message?: string;
    statusCode?: number;
    errors?: Record<string, string[]>;
  }>;

  if (axiosError.response) {
    return {
      message: axiosError.response.data?.message || 'An error occurred',
      statusCode: axiosError.response.status,
      errors: axiosError.response.data?.errors,
    };
  }

  if (axiosError.request) {
    return {
      message: 'No response from server. Check your connection.',
      statusCode: 0,
    };
  }

  return {
    message: (error as Error).message || 'An unexpected error occurred',
    statusCode: 500,
  };
};

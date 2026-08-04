export type ApiError = {
  code: string;
  message: string;
  details?: unknown[];
};

export type ApiSuccess<T, M = Record<string, unknown>> = {
  success: true;
  data: T;
  meta?: M;
};

export type ApiFailure = {
  success: false;
  error: ApiError;
};

export type ApiResponse<T, M = Record<string, unknown>> = ApiSuccess<T, M> | ApiFailure;

export type PageMeta = {
  page: number;
  pageSize: number;
  total: number;
};

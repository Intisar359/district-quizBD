import axios, { AxiosError, AxiosInstance } from 'axios';
import { bearerToken, logout } from '@/helpers/authHelper';
import { ApiErrorResponse } from '@/interfaces/IAxios';

const axiosInstance: AxiosInstance = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    if (
      error.response?.status === 401 &&
      typeof window !== 'undefined' &&
      !window.location.pathname.endsWith('/login')
    ) {
      logout();
      window.location.href = '/district-quiz/login';
    }
    return Promise.reject(error);
  },
);

export function getAxios(withAuth = false): AxiosInstance {
  if (withAuth) {
    const token = bearerToken();
    if (token) {
      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete axiosInstance.defaults.headers.common.Authorization;
    }
  } else {
    delete axiosInstance.defaults.headers.common.Authorization;
  }
  return axiosInstance;
}

export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const msg = error.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(', ');
    if (typeof msg === 'string') return msg;
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return 'Something went wrong';
}
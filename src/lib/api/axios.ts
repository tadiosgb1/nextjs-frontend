import axios, { AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios'
import { env } from '@/lib/env'
import { useAuthStore } from '@/lib/stores/auth.store'
import { AUTH_REFRESH } from '@/lib/api/endpoints'
import type { ApiError, ApiResponse } from '@/types/api'

// Extend InternalAxiosRequestConfig to carry the retry flag
interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

const axiosInstance = axios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — inject Bearer token for token strategy
axiosInstance.interceptors.request.use((config: RetryableRequestConfig) => {
  if (env.AUTH_STRATEGY === 'token') {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers = config.headers ?? {}
      config.headers['Authorization'] = `Bearer ${token}`
    }
  }
  return config
})

// Response interceptor — unwrap ApiResponse envelope
axiosInstance.interceptors.response.use(
  (response) => {
    const body = response.data as ApiResponse<unknown>
    if (body && typeof body === 'object' && 'success' in body) {
      if (body.success === false) {
        const err: ApiError = {
          message: body.message ?? 'Request failed',
          code: 'API_ERROR',
          statusCode: response.status,
        }
        return Promise.reject(err)
      }
      // Unwrap the data envelope
      response.data = body.data
    }
    return response
  },
  async (error) => {
    const originalRequest = error.config as RetryableRequestConfig

    if (!error.response || error.response.status !== 401) {
      return Promise.reject(error)
    }

    // Prevent infinite retry loops
    if (originalRequest._retry) {
      useAuthStore.getState().reset()
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
      return Promise.reject(error)
    }

    originalRequest._retry = true

    const refreshToken = useAuthStore.getState().refreshToken

    if (!refreshToken) {
      useAuthStore.getState().reset()
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
      return Promise.reject(error)
    }

    try {
      const { data } = await axiosInstance.post<{ accessToken: string }>(
        AUTH_REFRESH,
        { refreshToken }
      )
      const newToken = data.accessToken
      useAuthStore.getState().setToken(newToken)
      originalRequest.headers = originalRequest.headers ?? {}
      originalRequest.headers['Authorization'] = `Bearer ${newToken}`
      return axiosInstance(originalRequest)
    } catch {
      useAuthStore.getState().reset()
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
      return Promise.reject(error)
    }
  }
)

// Typed apiClient wrapper
export const apiClient = {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.get<T>(url, config).then((r) => r.data as T)
  },
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.post<T>(url, data, config).then((r) => r.data as T)
  },
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.put<T>(url, data, config).then((r) => r.data as T)
  },
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.patch<T>(url, data, config).then((r) => r.data as T)
  },
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.delete<T>(url, config).then((r) => r.data as T)
  },
}

export default axiosInstance

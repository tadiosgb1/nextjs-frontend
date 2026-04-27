export type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type ApiResponse<T> = {
  data: T
  message: string
  success: boolean
  pagination?: Pagination
}

export type ApiError = {
  message: string
  code: string
  statusCode: number
  details?: Record<string, string[]>
}

import type { ApiError } from '../types'

export const useApi = () => {
  const config = useRuntimeConfig()
  
  const baseURL = config.public.apiBase as string
  const timeout = config.public.apiTimeout as number
  
  const get = async <T>(endpoint: string, params?: Record<string, any>): Promise<T> => {
    try {
      const queryString = params ? '?' + new URLSearchParams(params).toString() : ''
      
      const response = await $fetch(endpoint + queryString, {
        baseURL,
        timeout,
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      })
      
      return response as T
    } catch (error: any) {
      throw handleError(error)
    }
  }
  

  const post = async <T>(endpoint: string, body?: any): Promise<T> => {
    try {
      const response = await $fetch(endpoint, {
        baseURL,
        timeout,
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body
      })
      
      return response as T
    } catch (error: any) {
      throw handleError(error)
    }
  }
  
  const put = async <T>(endpoint: string, body?: any): Promise<T> => {
    try {
      const response = await $fetch(endpoint, {
        baseURL,
        timeout,
        method: 'PUT',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body
      })
      
      return response as T
    } catch (error: any) {
      throw handleError(error)
    }
  }
  
  const del = async <T>(endpoint: string): Promise<T> => {
    try {
      const response = await $fetch(endpoint, {
        baseURL,
        timeout,
        method: 'DELETE',
        headers: {
          'Accept': 'application/json'
        }
      })
      
      return response as T
    } catch (error: any) {
      throw handleError(error)
    }
  }
  
  const handleError = (error: any): ApiError => {
    const apiError: ApiError = {
      message: error.message || 'Произошла ошибка при запросе к API',
      status: error.statusCode || error.status || 500
    }
    
    if (error.data?.errors) {
      apiError.errors = error.data.errors
      apiError.message = error.data.message || 'Ошибка валидации данных'
    }
    
    return apiError
  }
  
  return {
    get,
    post,
    put,
    delete: del
  }
}
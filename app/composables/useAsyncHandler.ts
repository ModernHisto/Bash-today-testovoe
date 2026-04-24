// app/composables/useAsyncHandler.ts
import type { ApiError } from '../types'

export const useAsyncHandler = () => {
  const loading = ref(false)
  const error = ref<ApiError | null>(null)
  
  const execute = async <T>(
    fn: () => Promise<T>,
    options?: {
      onSuccess?: (data: T) => void
      onError?: (error: ApiError) => void
      silent?: boolean
    }
  ): Promise<T | null> => {
    loading.value = true
    error.value = null
    
    try {
      const result = await fn()
      
      if (options?.onSuccess) {
        options.onSuccess(result)
      }
      
      return result
    } catch (e: any) {
      const apiError = e as ApiError
      error.value = apiError
      
      if (!options?.silent) {
        console.error('Ошибка выполнения:', apiError)
      }
      
      if (options?.onError) {
        options.onError(apiError)
      }
      
      return null
    } finally {
      loading.value = false
    }
  }
  
  const clearError = () => {
    error.value = null
  }
  
  return {
    loading: readonly(loading),
    error: readonly(error),
    execute,
    clearError
  }
}
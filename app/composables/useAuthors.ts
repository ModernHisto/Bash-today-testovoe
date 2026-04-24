// app/composables/useAuthors.ts
import type { Author, Post, PaginatedResponse } from '../types'

export const useAuthors = () => {
  const api = useApi()
  
  const getAuthors = async (params?: {
    page?: number
    per_page?: number
    search?: string
    category?: string  // ← добавляем параметр категории
  }): Promise<PaginatedResponse<Author>> => {
    return api.get<PaginatedResponse<Author>>('/authors', params)
  }
  
  const getAuthor = async (slug: string): Promise<{ data: Author }> => {
    return api.get<{ data: Author }>(`/authors/${slug}`)
  }
  
  const getAuthorPosts = async (
    slug: string, 
    params?: {
      page?: number
      per_page?: number
    }
  ): Promise<PaginatedResponse<Post>> => {
    return api.get<PaginatedResponse<Post>>(`/authors/${slug}/posts`, params)
  }
  
  const createAuthor = async (data: Partial<Author>): Promise<{ data: Author }> => {
    return api.post<{ data: Author }>('/authors', data)
  }
  
  const updateAuthor = async (id: number, data: Partial<Author>): Promise<{ data: Author }> => {
    return api.put<{ data: Author }>(`/authors/${id}`, data)
  }
  
  const deleteAuthor = async (id: number): Promise<{ message: string }> => {
    return api.delete<{ message: string }>(`/authors/${id}`)
  }
  
  return {
    getAuthors,
    getAuthor,
    getAuthorPosts,
    createAuthor,
    updateAuthor,
    deleteAuthor
  }
}
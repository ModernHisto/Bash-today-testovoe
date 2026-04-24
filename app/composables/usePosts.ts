// app/composables/usePosts.ts
import type { Post, PaginatedResponse } from '../types'

export const usePosts = () => {
  const api = useApi()
  
  const getPosts = async (params?: {
    page?: number
    per_page?: number
    author_id?: number
    search?: string
  }): Promise<PaginatedResponse<Post>> => {
    return api.get<PaginatedResponse<Post>>('/posts', params)
  }
  
  const getPost = async (slug: string): Promise<{ data: Post }> => {
    return api.get<{ data: Post }>(`/posts/${slug}`)
  }
  
  const getLatestPosts = async (limit: number = 6): Promise<{ data: Post[] }> => {
    return api.get<{ data: Post[] }>('/posts/latest', { limit })
  }
  
  const createPost = async (data: Partial<Post>): Promise<{ data: Post }> => {
    return api.post<{ data: Post }>('/posts', data)
  }
  
  const updatePost = async (id: number, data: Partial<Post>): Promise<{ data: Post }> => {
    return api.put<{ data: Post }>(`/posts/${id}`, data)
  }
  
  const deletePost = async (id: number): Promise<{ message: string }> => {
    return api.delete<{ message: string }>(`/posts/${id}`)
  }
  
  return {
    getPosts,
    getPost,
    getLatestPosts,
    createPost,
    updatePost,
    deletePost
  }
}
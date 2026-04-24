// app/types/index.ts

export interface Author {
  id: number
  name: string
  slug: string
  bio: string | null
  avatar: string | null
  posts_count?: number
  categories?: string[]  // ← убираем readonly, оставляем обычный массив
  rating?: number
  created_at?: string
  updated_at?: string
}

export interface Post {
  id: number
  author_id: number
  title: string
  slug: string
  excerpt: string
  content: string
  featured_image: string | null
  published_at: string | null
  created_at?: string
  updated_at?: string
  author?: Author
}

export interface PaginatedResponse<T> {
  data: T[]
  categories?: string[]
  categoryCounts?: Record<string, number>  // ← добавляем счётчики категорий
  links: {
    first: string
    last: string
    prev: string | null
    next: string | null
  }
  meta: {
    current_page: number
    from: number
    last_page: number
    path?: string
    per_page: number
    to: number
    total: number
  }
}

export interface SingleResponse<T> {
  data: T
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
  status?: number
}
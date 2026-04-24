export interface PaginationOptions {
  page?: number
  perPage?: number
  search?: string
  category?: string
}

export interface PaginationMeta {
  current_page: number
  from: number
  last_page: number
  per_page: number
  to: number
  total: number
}

export interface PaginatedResult<T> {
  data: T[]
  meta: PaginationMeta
  links: {
    first: string
    last: string
    prev: string | null
    next: string | null
  }
}

export const paginateData = <T>(
  data: T[],
  options: PaginationOptions,
  baseUrl: string
): PaginatedResult<T> => {
  const page = options.page || 1
  const perPage = options.perPage || 12
  
  const start = (page - 1) * perPage
  const end = start + perPage
  const paginatedData = data.slice(start, end)
  
  const total = data.length
  const lastPage = Math.ceil(total / perPage) || 1
  
  // Построение URL с параметрами
  const buildUrl = (targetPage: number): string => {
    const params = new URLSearchParams()
    params.append('page', targetPage.toString())
    params.append('per_page', perPage.toString())
    
    if (options.search) {
      params.append('search', options.search)
    }
    if (options.category) {
      params.append('category', options.category)
    }
    
    return `${baseUrl}?${params.toString()}`
  }
  
  return {
    data: paginatedData,
    meta: {
      current_page: page,
      from: total > 0 ? start + 1 : 0,
      last_page: lastPage,
      per_page: perPage,
      to: Math.min(end, total),
      total
    },
    links: {
      first: buildUrl(1),
      last: buildUrl(lastPage),
      prev: page > 1 ? buildUrl(page - 1) : null,
      next: end < total ? buildUrl(page + 1) : null
    }
  }
}
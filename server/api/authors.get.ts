// server/api/authors.get.ts
import { mockAuthors, availableCategories, filterAuthors } from '../data/authors'
import { paginateData } from '../utils/pagination'

export default defineEventHandler(async (event) => {
  console.log('✅ API: GET /api/authors called')
  
  const query = getQuery(event)
  const page = parseInt(query.page as string) || 1
  const perPage = parseInt(query.per_page as string) || 12
  const search = (query.search as string) || ''
  const category = (query.category as string) || ''
  
  // Фильтрация
  const filteredAuthors = filterAuthors({ search, category })
  
  // Пагинация
  const result = paginateData(filteredAuthors, { page, perPage, search, category }, '/api/authors')
  
  // ✅ Подсчёт количества авторов в каждой категории
  const categoryCounts: Record<string, number> = {}
  
  availableCategories.forEach(cat => {
    categoryCounts[cat] = mockAuthors.filter(author => 
      author.categories?.includes(cat)
    ).length
  })
  
  return {
    ...result,
    categories: availableCategories,
    categoryCounts  // ← добавляем счётчики
  }
})
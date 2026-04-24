import { findAuthorBySlug } from '../../../data/authors'
import { generatePostsForAuthor } from '../../../utils/postGenerator'
import { paginateData } from '../../../utils/pagination'

export default defineEventHandler(async (event) => {
  console.log('✅ API: GET /api/authors/[slug]/posts called')
  
  const slug = getRouterParam(event, 'slug')
  
  if (!slug) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Не указан slug автора'
    })
  }
  
  const author = findAuthorBySlug(slug)
  
  if (!author) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Автор не найден'
    })
  }
  
  const query = getQuery(event)
  const page = parseInt(query.page as string) || 1
  const perPage = parseInt(query.per_page as string) || 10
  
  // Генерируем посты
  const posts = generatePostsForAuthor(author)
  
  // Пагинация
  const result = paginateData(posts, { page, perPage }, `/api/authors/${slug}/posts`)
  
  return result
})
import { findAuthorBySlug } from '../../data/authors'

export default defineEventHandler(async (event) => {
  console.log('✅ API: GET /api/authors/[slug] called')
  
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
  
  return {
    data: author
  }
})
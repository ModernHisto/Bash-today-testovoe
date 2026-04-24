import { mockAuthors } from '../../data/authors'
import { findPostBySlug } from '../../utils/postGenerator'

export default defineEventHandler(async (event) => {
  console.log('✅ API: GET /api/posts/[slug] called')
  
  const slug = getRouterParam(event, 'slug')
  
  if (!slug) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Не указан slug поста'
    })
  }
  
  const post = findPostBySlug(slug, mockAuthors)
  
  if (!post) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Пост не найден'
    })
  }
  
  return {
    data: post
  }
})
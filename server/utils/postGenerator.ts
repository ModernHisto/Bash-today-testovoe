// server/utils/postGenerator.ts
import type { MockAuthor } from '../data/authors'

export interface MockPost {
  id: number
  author_id: number
  title: string
  slug: string
  excerpt: string
  content: string
  featured_image: string | null
  published_at: string
  created_at: string
  updated_at: string
  author?: MockAuthor
}

export const generatePostsForAuthor = (author: MockAuthor): MockPost[] => {
  const posts: MockPost[] = []
  
  for (let i = 1; i <= author.posts_count; i++) {
    posts.push({
      id: i,
      author_id: author.id,
      title: `Статья ${i} от ${author.name}`,
      slug: `post-${i}-${author.slug}`,
      excerpt: `Это краткое описание статьи номер ${i}. Здесь будет захватывающий текст, привлекающий внимание читателя.`,
      content: generatePostContent(i, author.name),
      featured_image: `https://api.bash.today/storage/uploads/posts/md_9677156d-c174-4cb6-95e5-ad67ca2c5bad_webp.webp`,
      published_at: new Date(Date.now() - i * 86400000).toISOString(),
      created_at: new Date(Date.now() - i * 86400000).toISOString(),
      updated_at: new Date(Date.now() - i * 86400000).toISOString(),
      author
    })
  }
  
  return posts
}

export const generatePostContent = (postId: number, authorName: string): string => {
  return `
    <p>Это полный текст статьи номер ${postId} от автора ${authorName}.</p>
    <h2>Введение</h2>
    <p>В этой статье мы рассмотрим интересные аспекты темы, которая волнует многих читателей. Автор ${authorName} подготовил глубокий анализ и практические рекомендации.</p>
    <h2>Основная часть</h2>
    <p>Здесь располагается основной контент статьи. В реальном проекте здесь будет захватывающий и полезный материал, который автор тщательно подготовил для своих читателей.</p>
    <p>Статья содержит примеры, иллюстрации и подробные объяснения сложных концепций простым языком.</p>
    <h2>Заключение</h2>
    <p>Подводя итоги, можно сказать, что тема раскрыта полностью. Читатель получил ценные знания и практические навыки, которые сможет применить в своей деятельности.</p>
  `
}

export const findPostBySlug = (
  slug: string,
  authors: MockAuthor[]
): MockPost | null => {
  const match = slug.match(/^post-(\d+)-(.+)$/)

if (!match || match.length < 3) {
  throw createError({
    statusCode: 400,
    statusMessage: 'Неверный формат slug поста'
  })
}

const [, postIdStr, authorSlug] = match

if (!postIdStr || !authorSlug) {
  throw createError({
    statusCode: 400,
    statusMessage: 'Неверный формат slug поста'
  })
}

const postId = parseInt(postIdStr)
  
  if (!authorSlug) return null
  
  const author = authors.find(a => a.slug === authorSlug)
  
  if (!author) return null
  
  if (postId > author.posts_count || postId < 1) return null
  
  return {
    id: postId,
    author_id: author.id,
    title: `Статья ${postId} от ${author.name}`,
    slug: slug,
    excerpt: `Это подробное описание статьи номер ${postId}. Здесь представлен захватывающий текст, который привлекает внимание читателя и даёт понимание о чём пойдёт речь в статье.`,
    content: generatePostContent(postId, author.name),
    featured_image: `https://api.bash.today/storage/uploads/posts/md_d284a7e6-fe60-4507-98bd-de2090f4dee7_webp.webp`,
    published_at: new Date(Date.now() - postId * 86400000).toISOString(),
    created_at: new Date(Date.now() - postId * 86400000).toISOString(),
    updated_at: new Date(Date.now() - postId * 86400000).toISOString(),
    author
  }
}
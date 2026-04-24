<template>
  <div class="post-page">
      <!-- Индикатор загрузки -->
      <div v-if="loading" class="post-page__loading">
        <div class="loading-spinner">
          <UIcon name="i-heroicons-arrow-path" class="loading-spinner__icon" />
          <p class="loading-spinner__text">Загружаем статью...</p>
        </div>
      </div>
      
      <!-- Сообщение об ошибке -->
      <div v-else-if="error" class="post-page__error">
        <UAlert
          type="error"
          :title="error.message"
          class="post-page__alert"
        />
        <div class="post-page__actions">
          <UButton @click="() => loadPost()" color="primary" class="post-page__button">
            Повторить загрузку
          </UButton>
          <UButton to="/authors" variant="ghost" class="post-page__button">
            К списку авторов
          </UButton>
        </div>
      </div>
      
      <!-- Контент поста -->
      <article v-else class="post">
        <!-- Хлебные крошки -->
        <nav class="post__breadcrumbs breadcrumbs">
          <NuxtLink to="/" class="breadcrumbs__link">Главная</NuxtLink>
          <UIcon name="i-heroicons-chevron-right" class="breadcrumbs__separator" />
          <NuxtLink to="/authors" class="breadcrumbs__link">Авторы</NuxtLink>
          <UIcon name="i-heroicons-chevron-right" class="breadcrumbs__separator" />
          <NuxtLink 
            v-if="post.author" 
            :to="`/authors/${post.author.slug}`" 
            class="breadcrumbs__link"
          >
            {{ post.author.name }}
          </NuxtLink>
          <UIcon name="i-heroicons-chevron-right" class="breadcrumbs__separator" />
          <span class="breadcrumbs__current">{{ post.title }}</span>
        </nav>
        
        <!-- Шапка поста -->
        <header class="post__header">
          <!-- 1. Дата публикации -->
          <div class="post__meta">
            <time 
              v-if="post.published_at" 
              :datetime="post.published_at" 
              class="post__date"
            >
              {{ formatDate(post.published_at) }}
            </time>
            <span v-else class="post__date post__date--empty">Дата не указана</span>
            
            <span class="post__meta-separator">•</span>
            
            <div class="post__reading-time">
              <UIcon name="i-heroicons-clock" class="post__reading-icon" />
              <span>{{ readingTime }} мин. чтения</span>
            </div>
          </div>
          
          <!-- 2. Заголовок H1 -->
          <div class="post__title-wrapper">
            <h1 class="post__title">{{ post.title }}</h1>
            <FavoriteButton :post="post" size="lg" class="post__favorite" />
          </div>
        </header>
        
        <!-- 3. Изображение -->
        <div v-if="post.featured_image" class="post__image-wrapper">
          <img 
            :src="post.featured_image" 
            :alt="post.title"
            class="post__image"
          />
        </div>
        
        <!-- 4. Описание (excerpt) -->
        <div class="post__excerpt-wrapper">
          <p class="post__excerpt">{{ post.excerpt }}</p>
        </div>
        
        <!-- Содержание поста -->
        <div class="post__content content">
          <div v-html="post.content" class="content__html"></div>
        </div>
        
        <!-- Информация об авторе -->
        <div v-if="post.author" class="post__author author-card">
          <UAvatar 
            :src="post.author.avatar || undefined" 
            :alt="post.author.name" 
            size="xl" 
            class="author-card__avatar"
          />
          <div class="author-card__info">
            <p class="author-card__label">Автор статьи</p>
            <NuxtLink :to="`/authors/${post.author.slug}`" class="author-card__name">
              {{ post.author.name }}
            </NuxtLink>
            <p class="author-card__bio">{{ post.author.bio }}</p>
          </div>
        </div>
        
        <!-- Навигация -->
        <footer class="post__footer">
          <UButton 
            to="/authors" 
            variant="outline" 
            size="lg" 
            icon="i-heroicons-arrow-left"
            class="post__back-button"
          >
            Назад к авторам
          </UButton>
          
        </footer>
      </article>
  </div>
</template>

<script setup lang="ts">
import type { Post } from '../../types'

const route = useRoute()
const slug = route.params.slug as string

const { getPost } = usePosts()
const { loading, error, execute } = useAsyncHandler()

const post = ref<Post>({
  id: 0,
  author_id: 0,
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  featured_image: null,
  published_at: null
})

// Вычисляем примерное время чтения
const readingTime = computed(() => {
  const text = post.value.content.replace(/<[^>]*>/g, '')
  const words = text.split(/\s+/).length
  return Math.ceil(words / 200)
})

const loadPost = async () => {
  await execute(
    async () => {
      const response = await getPost(slug)
      post.value = response.data
    }
  )
}

function formatDate(dateString: string | null): string {
  if (!dateString) return 'Дата не указана'
  
  const date = new Date(dateString)
  return date.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

await loadPost()
</script>

<style scoped>
/* ===== POST PAGE ===== */
.post-page__container {
  max-width: 900px;
  margin: 0 auto;
}

.post-page__loading {
  display: flex;
  justify-content: center;
  padding: 5rem 0;
}

.post-page__error {
  padding: 5rem 0;
}

.post-page__alert {
  max-width: 600px;
  margin: 0 auto;
}

.post-page__actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 1.5rem;
}

/* ===== LOADING SPINNER ===== */
.loading-spinner {
  text-align: center;
}

.loading-spinner__icon {
  width: 3rem;
  height: 3rem;
  animation: spin 1s linear infinite;
  color: var(--color-primary-600);
  margin: 0 auto 1rem;
}

.loading-spinner__text {
  color: var(--color-neutral-500);
}

/* ===== BREADCRUMBS ===== */
.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 2rem;
  font-size: 0.875rem;
}

.breadcrumbs__link {
  color: var(--color-neutral-500);
  text-decoration: none;
  transition: color 0.2s;
}

.breadcrumbs__link:hover {
  color: var(--color-primary-600);
}

.breadcrumbs__separator {
  width: 1rem;
  height: 1rem;
  color: var(--color-neutral-400);
}

.breadcrumbs__current {
  color: var(--color-neutral-700);
  font-weight: 500;
}

/* ===== POST ===== */
.post {
  animation: fadeIn 0.5s ease-out;
}

/* Header */
.post__header {
  margin-bottom: 2rem;
}

/* 1. Дата публикации */
.post__meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
  color: var(--color-neutral-600);
  font-size: 0.9375rem;
}

.post__date {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
}

.post__date--empty {
  font-style: italic;
  color: var(--color-neutral-400);
}

.post__meta-separator {
  color: var(--color-neutral-400);
}

.post__reading-time {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.post__reading-icon {
  width: 1rem;
  height: 1rem;
}

/* 2. Заголовок H1 */
.post__title-wrapper {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1.5rem;
}

.post__title {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
  color: var(--color-neutral-900);
  margin: 0;
  flex: 1;
}

.post__favorite {
  flex-shrink: 0;
}

/* 3. Изображение */
.post__image-wrapper {
  margin-bottom: 2rem;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.post__image {
  width: 100%;
  height: auto;
  display: block;
  object-fit: cover;
  max-height: 500px;
}

/* 4. Описание (excerpt) */
.post__excerpt-wrapper {
  margin-bottom: 2.5rem;
  padding: 1.5rem 2rem;
  background: linear-gradient(135deg, var(--color-primary-50) 0%, var(--color-primary-100) 100%);
  border-left: 4px solid var(--color-primary-500);
  border-radius: 0 1rem 1rem 0;
}

.post__excerpt {
  font-size: 1.25rem;
  line-height: 1.6;
  font-style: italic;
  color: var(--color-neutral-800);
  margin: 0;
}

/* Content */
.post__content {
  margin-bottom: 3rem;
}

.content__html {
  font-size: 1.125rem;
  line-height: 1.75;
  color: var(--color-neutral-700);
}

/* Стили для HTML-контента */
.content__html :deep(h2) {
  font-size: 1.875rem;
  font-weight: 700;
  margin: 2rem 0 1rem;
  color: var(--color-neutral-900);
}

.content__html :deep(h3) {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 1.75rem 0 1rem;
  color: var(--color-neutral-800);
}

.content__html :deep(p) {
  margin-bottom: 1.25rem;
}

.content__html :deep(a) {
  color: var(--color-primary-600);
  text-decoration: none;
}

.content__html :deep(a:hover) {
  text-decoration: underline;
}

.content__html :deep(blockquote) {
  margin: 1.5rem 0;
  padding: 1rem 1.5rem;
  background: var(--color-neutral-50);
  border-left: 4px solid var(--color-primary-500);
  border-radius: 0 0.5rem 0.5rem 0;
  font-style: italic;
}

.content__html :deep(code) {
  background: var(--color-neutral-100);
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  font-size: 0.875em;
}

.content__html :deep(pre) {
  background: var(--color-neutral-900);
  padding: 1rem;
  border-radius: 0.5rem;
  overflow-x: auto;
}

.content__html :deep(pre code) {
  background: transparent;
  color: var(--color-neutral-100);
}

/* Author Card */
.author-card {
  display: flex;
  gap: 1.5rem;
  padding: 1.5rem;
  margin: 2rem 0;
  background: var(--color-neutral-50);
  border-radius: 1rem;
  border: 1px solid var(--color-neutral-200);
}

.author-card__avatar {
  flex-shrink: 0;
  border: 3px solid var(--color-primary-100);
}

.author-card__info {
  flex: 1;
}

.author-card__label {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-primary-600);
  margin-bottom: 0.25rem;
}

.author-card__name {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-neutral-900);
  text-decoration: none;
  transition: color 0.2s;
}

.author-card__name:hover {
  color: var(--color-primary-600);
}

.author-card__bio {
  margin-top: 0.5rem;
  color: var(--color-neutral-600);
  font-size: 0.9375rem;
  line-height: 1.5;
}

/* Footer */
.post__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 2rem;
  margin-top: 2rem;
  border-top: 1px solid var(--color-neutral-200);
}

.post__back-button {
  font-weight: 500;
}

/* ===== ANIMATIONS ===== */
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .post-page {
    padding: 1rem 0;
  }
  
  .post__title {
    font-size: 2rem;
  }
  
  .post__title-wrapper {
    flex-direction: column;
    gap: 1rem;
  }
  
  .post__excerpt-wrapper {
    padding: 1.25rem 1.5rem;
  }
  
  .post__excerpt {
    font-size: 1.125rem;
  }
  
  .author-card {
    flex-direction: column;
    text-align: center;
  }
  
  .author-card__avatar {
    margin: 0 auto;
  }
  
  .post__footer {
    flex-direction: column;
    gap: 1.5rem;
  }
}

@media (max-width: 480px) {
  .post__title {
    font-size: 1.75rem;
  }
  
  .post__meta {
    font-size: 0.8125rem;
  }
  
  .post__excerpt-wrapper {
    padding: 1rem;
  }
  
  .post__excerpt {
    font-size: 1rem;
  }
  
  .breadcrumbs {
    font-size: 0.75rem;
  }
}
</style>
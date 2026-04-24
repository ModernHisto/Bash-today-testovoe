<template>
  <div class="author-page">
      <!-- Индикатор загрузки -->
      <div v-if="loading" class="author-page__loading">
        <div class="loading-spinner">
          <UIcon name="i-heroicons-arrow-path" class="loading-spinner__icon" />
          <p class="loading-spinner__text">Загружаем профиль автора...</p>
        </div>
      </div>
      
      <!-- Сообщение об ошибке -->
      <div v-else-if="error" class="author-page__error">
        <UAlert
          type="error"
          :title="error.message"
          class="author-page__alert"
        />
        <div class="author-page__actions">
          <UButton @click="() => loadData()" color="primary" class="author-page__button">
            Повторить загрузку
          </UButton>
        </div>
      </div>
      
      <!-- Контент -->
      <template v-else>
        <!-- 1. Навигация (хлебные крошки) -->
        <nav class="author-page__breadcrumbs breadcrumbs">
          <NuxtLink to="/" class="breadcrumbs__link">Главная</NuxtLink>
          <UIcon name="i-heroicons-chevron-right" class="breadcrumbs__separator" />
          <NuxtLink to="/authors" class="breadcrumbs__link">Авторы</NuxtLink>
          <UIcon name="i-heroicons-chevron-right" class="breadcrumbs__separator" />
          <span class="breadcrumbs__current">{{ author?.name }}</span>
        </nav>
        
        <!-- 2. Профиль автора (изображение + имя в одной строке) -->
        <div class="author-profile">
          <div class="author-profile__avatar-wrapper">
            <UAvatar 
              :src="author?.avatar || undefined" 
              :alt="author?.name" 
              size="3xl" 
              class="author-profile__avatar"
            />
          </div>
          <div class="author-profile__info">
            <h1 class="author-profile__name">{{ author?.name }}</h1>
            
            <!-- Статистика -->
            <div class="author-profile__stats">
              <div class="author-profile__stat">
                <UIcon name="i-heroicons-document-text" class="author-profile__stat-icon" />
                <span class="author-profile__stat-value">{{ author?.posts_count || 0 }}</span>
                <span class="author-profile__stat-label">{{ getPostWord(author?.posts_count || 0) }}</span>
              </div>
              <div v-if="author?.rating" class="author-profile__stat">
                <UIcon name="i-heroicons-star" class="author-profile__stat-icon author-profile__stat-icon--star" />
                <span class="author-profile__stat-value">{{ author.rating }}</span>
                <span class="author-profile__stat-label">рейтинг</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 3. Описание автора -->
        <div class="author-bio">
          <p class="author-bio__text">{{ author?.bio || 'Биография пока не добавлена' }}</p>
        </div>
        
        <!-- 4. Посты автора -->
        <div class="author-posts">
          
          <!-- Нет постов -->
          <div v-if="posts.length === 0" class="author-posts__empty">
            <UIcon name="i-heroicons-document" class="author-posts__empty-icon" />
            <h3 class="author-posts__empty-title">Нет опубликованных статей</h3>
            <p class="author-posts__empty-text">У этого автора пока нет опубликованных статей</p>
          </div>
          
          <!-- Сетка постов в 2 колонки -->
          <div v-else class="author-posts__grid">
            <article 
              v-for="postItem in posts" 
              :key="postItem.id" 
              class="post-card"
            >
              <!-- Изображение поста -->
              <NuxtLink :to="`/posts/${postItem.slug}`" class="post-card__image-link">
                <img 
                  :src="postItem.featured_image || `https://picsum.photos/600/400?random=${postItem.id}`" 
                  :alt="postItem.title"
                  class="post-card__image"
                />
              </NuxtLink>
              
              <!-- Контент поста -->
              <div class="post-card__content">
                <!-- Мета-информация -->
                <div class="post-card__meta">
                  <time 
                    v-if="postItem.published_at" 
                    :datetime="postItem.published_at" 
                    class="post-card__date"
                  >
                    {{ formatDate(postItem.published_at) }}
                  </time>
                  <span v-else class="post-card__date post-card__date--empty">Дата не указана</span>
                  
                  <span class="post-card__meta-separator">•</span>
                  
                  <div class="post-card__reading-time">
                    <UIcon name="i-heroicons-clock" class="post-card__reading-icon" />
                    <span>{{ getReadingTime(postItem) }} мин</span>
                  </div>
                </div>
                
                <!-- Заголовок -->
                <NuxtLink :to="`/posts/${postItem.slug}`" class="post-card__title-link">
                  <h3 class="post-card__title">{{ postItem.title }}</h3>
                </NuxtLink>
                
                <!-- Краткое описание -->
                <p class="post-card__excerpt">{{ postItem.excerpt }}</p>
                
                <!-- Футер карточки -->
                <div class="post-card__footer">
                  <div class="post-card__categories">
                    <UBadge 
                      v-if="postItem.author?.categories?.[0]" 
                      variant="soft" 
                      size="sm"
                      class="post-card__category"
                    >
                      {{ postItem.author.categories[0] }}
                    </UBadge>
                  </div>
                  
                  <div class="post-card__actions">
                    <FavoriteButton :post="postItem" size="sm" variant="ghost" class="post-card__favorite" />
                    <UButton 
                      :to="`/posts/${postItem.slug}`"
                      variant="ghost" 
                      color="primary"
                      trailing-icon="i-heroicons-arrow-right"
                      class="post-card__read-more"
                    >
                      Читать
                    </UButton>
                  </div>
                </div>
              </div>
            </article>
          </div>
          
          <!-- Пагинация -->
          <div v-if="pagination && pagination.last_page > 1" class="author-posts__pagination">
            <UPagination 
              v-model="currentPage" 
              :total="pagination.total" 
              :page-size="pagination.per_page"
              show-first
              show-last
              @update:model-value="(page: number) => handlePageChange(page)"
            />
          </div>
        </div>
      </template>
  </div>
</template>

<script setup lang="ts">
import type { Author, Post, PaginatedResponse } from '../../types'

const route = useRoute()
const slug = route.params.slug as string

const { getAuthor, getAuthorPosts } = useAuthors()
const { loading, error, execute } = useAsyncHandler()

const author = ref<Author | null>(null)
const posts = ref<Post[]>([])
const pagination = ref<PaginatedResponse<Post>['meta'] | null>(null)
const currentPage = ref(1)

// Загрузка данных
const loadData = async (page: number = currentPage.value) => {
  await execute(
    async () => {
      const [authorData, postsData] = await Promise.all([
        getAuthor(slug),
        getAuthorPosts(slug, { page, per_page: 20 }) // Максимум 20 статей на странице
      ])
      
      author.value = authorData.data
      posts.value = postsData.data
      pagination.value = postsData.meta
    }
  )
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  loadData(page)
  window.scrollTo({ top: 0, behavior: 'smooth' })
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

function getReadingTime(postItem: Post): number {
  const text = postItem.content.replace(/<[^>]*>/g, '')
  const words = text.split(/\s+/).length
  return Math.ceil(words / 200)
}

function getPostWord(count: number): string {
  const lastDigit = count % 10
  const lastTwoDigits = count % 100
  
  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) return 'статей'
  if (lastDigit === 1) return 'статья'
  if (lastDigit >= 2 && lastDigit <= 4) return 'статьи'
  return 'статей'
}

await loadData()
</script>

<style scoped>
/* ===== AUTHOR PAGE ===== */
.author-page__container {
  max-width: 1200px;
}

.author-page__loading {
  display: flex;
  justify-content: center;
  padding: 5rem 0;
}

.author-page__error {
  padding: 5rem 0;
}

.author-page__alert {
  max-width: 600px;
  margin: 0 auto;
}

.author-page__actions {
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

/* ===== 1. BREADCRUMBS ===== */
.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 2.5rem;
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

/* ===== 2. AUTHOR PROFILE (изображение + имя в одной строке) ===== */
.author-profile {
  display: flex;
  align-items: center;
  gap: 2rem;
  margin-bottom: 1.5rem;
  padding: 2rem;
}

.author-profile__avatar-wrapper {
  flex-shrink: 0;
}

.author-profile__avatar {
  border: 4px solid white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.author-profile__info {
  flex: 1;
}

.author-profile__name {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--color-neutral-900);
  margin: 0 0 1rem 0;
  line-height: 1.2;
}

.author-profile__stats {
  display: flex;
  gap: 2rem;
}

.author-profile__stat {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.author-profile__stat-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: var(--color-primary-600);
}

.author-profile__stat-icon--star {
  color: var(--color-yellow-500);
}

.author-profile__stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-neutral-800);
}

.author-profile__stat-label {
  font-size: 0.875rem;
  color: var(--color-neutral-600);
}

/* ===== 3. AUTHOR BIO ===== */
.author-bio {
  margin-bottom: 3rem;
  padding: 1.5rem 2rem;
  background: var(--color-neutral-50);
  border-radius: 1rem;
  border: 1px solid var(--color-neutral-200);
}

.author-bio__text {
  font-size: 1.125rem;
  line-height: 1.7;
  color: var(--color-neutral-700);
  margin: 0;
}

/* Сетка постов в 2 колонки */
.author-posts__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-bottom: 2.5rem;
}

/* Пустое состояние */
.author-posts__empty {
  text-align: center;
  padding: 4rem 2rem;
  background: var(--color-neutral-50);
  border-radius: 1rem;
  border: 1px dashed var(--color-neutral-300);
}

.author-posts__empty-icon {
  width: 4rem;
  height: 4rem;
  color: var(--color-neutral-400);
  margin: 0 auto 1rem;
}

.author-posts__empty-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-neutral-700);
  margin: 0 0 0.5rem 0;
}

.author-posts__empty-text {
  color: var(--color-neutral-500);
  margin: 0;
}

/* Пагинация */
.author-posts__pagination {
  display: flex;
  justify-content: center;
  margin-top: 2rem;
}

/* ===== POST CARD ===== */
.post-card {
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  border: 1px solid var(--color-neutral-200);
  height: 100%;
}

.post-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

/* Изображение */
.post-card__image-link {
  display: block;
  overflow: hidden;
}

.post-card__image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.post-card:hover .post-card__image {
  transform: scale(1.05);
}

/* Контент */
.post-card__content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
}

/* Мета-информация */
.post-card__meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 0.75rem;
  font-size: 0.8125rem;
  color: var(--color-neutral-500);
}

.post-card__date {
  display: inline-flex;
  align-items: center;
}

.post-card__date--empty {
  font-style: italic;
  color: var(--color-neutral-400);
}

.post-card__meta-separator {
  color: var(--color-neutral-400);
}

.post-card__reading-time {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.post-card__reading-icon {
  width: 0.875rem;
  height: 0.875rem;
}

/* Заголовок */
.post-card__title-link {
  text-decoration: none;
  margin-bottom: 0.75rem;
}

.post-card__title {
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.4;
  color: var(--color-neutral-900);
  margin: 0;
  transition: color 0.2s;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-card__title-link:hover .post-card__title {
  color: var(--color-primary-600);
}

/* Краткое описание */
.post-card__excerpt {
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--color-neutral-600);
  margin: 0 0 1rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

/* Футер карточки */
.post-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid var(--color-neutral-200);
}

.post-card__categories {
  display: flex;
  gap: 0.5rem;
}

.post-card__category {
  font-size: 0.75rem;
}

.post-card__actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.post-card__favorite {
  opacity: 0.7;
  transition: opacity 0.2s;
}

.post-card__favorite:hover {
  opacity: 1;
}

.post-card__read-more {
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

/* ===== RESPONSIVE ===== */
@media (max-width: 1024px) {
  .author-page {
    padding: 1.5rem 0;
  }
  
  .author-profile__name {
    font-size: 2rem;
  }
}

@media (max-width: 768px) {
  .author-page {
    padding: 1rem 0;
  }
  
  /* Адаптация профиля */
  .author-profile {
    flex-direction: column;
    text-align: center;
    padding: 1.5rem;
  }
  
  .author-profile__stats {
    justify-content: center;
  }
  
  .author-profile__name {
    font-size: 1.75rem;
  }
  
  /* Сетка постов - переключаем на 1 колонку */
  .author-posts__grid {
    grid-template-columns: 1fr;
  }
  
  .author-bio {
    padding: 1.25rem 1.5rem;
  }
  
  .author-bio__text {
    font-size: 1rem;
  }
  
  .author-posts__title {
    font-size: 1.5rem;
  }
}

@media (max-width: 480px) {
  .author-profile {
    padding: 1rem;
  }
  
  .author-profile__name {
    font-size: 1.5rem;
  }
  
  .author-profile__stats {
    flex-direction: column;
    gap: 0.75rem;
    align-items: center;
  }
  
  .breadcrumbs {
    margin-bottom: 1.5rem;
    font-size: 0.75rem;
  }
  
  .post-card__content {
    padding: 1rem;
  }
  
  .post-card__title {
    font-size: 1.125rem;
  }
}
</style>
<template>

    <div class="mb-8">
      <div class="flex items-center gap-3 mb-2">
        <UIcon name="i-heroicons-heart-solid" class="w-8 h-8 text-red-500" />
        <h1 class="text-4xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
          Избранное
        </h1>
      </div>
      <p class="text-neutral-600 dark:text-neutral-400">
        Сохранённые статьи, которые вас заинтересовали
      </p>
    </div>
    
    <!-- Статистика -->
    <div class="bg-white dark:bg-neutral-900 rounded-xl shadow-sm p-6 mb-8">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <UBadge color="error" variant="soft" size="lg">
            <UIcon name="i-heroicons-heart" class="w-4 h-4 mr-1" />
            {{ favoritesCount }} {{ getArticleWord(favoritesCount) }}
          </UBadge>
        </div>
        
        <UButton 
          v-if="favoritesCount > 0"
          color="error" 
          variant="ghost"
          icon="i-heroicons-trash"
          @click="showClearConfirm = true"
        >
          Очистить всё
        </UButton>
      </div>
    </div>
    
    <!-- Пустое состояние -->
    <div v-if="favoritesCount === 0" class="text-center py-20">
      <UIcon name="i-heroicons-heart" class="w-20 h-20 text-neutral-300 dark:text-neutral-600 mx-auto mb-4" />
      <h3 class="text-2xl font-semibold text-neutral-600 dark:text-neutral-300 mb-2">
        Пока нет избранных статей
      </h3>
      <p class="text-neutral-500 mb-6">
        Добавляйте интересные статьи в избранное, чтобы вернуться к ним позже
      </p>
      <UButton to="/authors" color="primary" size="lg">
        <UIcon name="i-heroicons-users" class="w-5 h-5 mr-2" />
        К авторам
      </UButton>
    </div>
    
    <!-- Список избранных статей -->
    <div v-else class="space-y-6">
      <!-- ✅ Исправлено: убран неверный синтаксис :ui -->
      <UCard 
        v-for="postItem in favorites" 
        :key="postItem.id"
        class="hover:shadow-xl transition-all duration-300 overflow-hidden p-0"
      >
        <div class="flex flex-col md:flex-row">
          <!-- Изображение -->
          <div class="md:w-1/4 bg-neutral-100 dark:bg-neutral-800">
            <NuxtLink :to="`/posts/${postItem.slug}`" class="block h-full">
              <img 
                :src="postItem.featured_image || `https://picsum.photos/400/300?random=${postItem.id}`" 
                :alt="postItem.title"
                class="w-full h-48 md:h-full object-cover hover:opacity-90 transition-opacity"
              />
            </NuxtLink>
          </div>
          
          <!-- Контент -->
          <div class="flex-1 p-6">
            <div class="flex items-start justify-between gap-4 mb-3">
              <div class="flex-1">
                <!-- Информация об авторе -->
                <div v-if="postItem.author" class="flex items-center gap-2 mb-2">
                  <UAvatar 
                    :src="postItem.author.avatar || undefined" 
                    :alt="postItem.author.name" 
                    size="xs" 
                  />
                  <NuxtLink :to="`/authors/${postItem.author.slug}`" class="text-sm text-neutral-600 dark:text-neutral-400 hover:text-primary-600">
                    {{ postItem.author.name }}
                  </NuxtLink>
                  <span class="text-neutral-400">•</span>
                  <div class="flex items-center gap-1 text-sm text-neutral-500">
                    <UIcon name="i-heroicons-calendar" class="w-4 h-4" />
                    <time v-if="postItem.published_at" :datetime="postItem.published_at">
                      {{ formatDate(postItem.published_at) }}
                    </time>
                  </div>
                </div>
                
                <!-- Заголовок -->
                <NuxtLink :to="`/posts/${postItem.slug}`">
                  <h3 class="text-xl font-bold hover:text-primary-600 dark:hover:text-primary-400 transition">
                    {{ postItem.title }}
                  </h3>
                </NuxtLink>
              </div>
              
              <!-- Кнопка удаления -->
              <UButton
                color="error"
                variant="ghost"
                icon="i-heroicons-trash"
                @click="removeFromFavorites(postItem.id)"
              />
            </div>
            
            <p class="text-neutral-600 dark:text-neutral-400 mb-4 line-clamp-2">
              {{ postItem.excerpt }}
            </p>
            
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <UIcon name="i-heroicons-clock" class="w-4 h-4 text-neutral-500" />
                <span class="text-sm text-neutral-500">{{ getReadingTime(postItem) }} мин. чтения</span>
              </div>
              
              <UButton 
                :to="`/posts/${postItem.slug}`"
                variant="ghost" 
                color="primary"
                trailing-icon="i-heroicons-arrow-right"
              >
                Читать
              </UButton>
            </div>
          </div>
        </div>
      </UCard>
    </div>
    
    <!-- Модальное окно подтверждения очистки -->
    <UModal v-model="showClearConfirm">
      <UCard>
        <template #header>
          <h3 class="text-xl font-bold">Очистить избранное?</h3>
        </template>
        
        <p class="text-neutral-600 dark:text-neutral-400">
          Вы уверены, что хотите удалить все статьи из избранного? Это действие нельзя отменить.
        </p>
        
        <template #footer>
          <div class="flex justify-end gap-3">
            <UButton color="neutral" variant="ghost" @click="showClearConfirm = false">
              Отмена
            </UButton>
            <UButton color="error" @click="clearAllFavorites">
              Очистить
            </UButton>
          </div>
        </template>
      </UCard>
    </UModal>
</template>

<script setup lang="ts">
import type { Post } from '~/types'

const { favorites, favoritesCount, removeFromFavorites } = useFavorites()

const showClearConfirm = ref(false)

// Очистка всего избранного
const clearAllFavorites = () => {
  // Создаём копию массива, так как будем мутировать при удалении
  const postsToRemove = [...favorites.value]
  postsToRemove.forEach(postItem => {
    removeFromFavorites(postItem.id)
  })
  
  showClearConfirm.value = false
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

// ✅ Исправлено: параметр переименован на postItem
function getReadingTime(postItem: Post): number {
  const text = postItem.content.replace(/<[^>]*>/g, '')
  const words = text.split(/\s+/).length
  return Math.ceil(words / 200)
}

function getArticleWord(count: number): string {
  const lastDigit = count % 10
  const lastTwoDigits = count % 100
  
  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) return 'статей'
  if (lastDigit === 1) return 'статья'
  if (lastDigit >= 2 && lastDigit <= 4) return 'статьи'
  return 'статей'
}
</script>

<style scoped>
/* ✅ Правильное CSS свойство с вендорным префиксом и стандартным */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
// app/composables/useFavorites.ts
import type { Post } from '~/types'

export const useFavorites = () => {
  const favorites = ref<Post[]>([])
  const favoriteIds = ref<Set<number>>(new Set())
  
  // Загрузка избранного из localStorage
  const loadFavorites = () => {
    if (process.client) {
      const stored = localStorage.getItem('blog_favorites')
      if (stored) {
        try {
          const parsed = JSON.parse(stored)
          // Создаём обычные массивы вместо readonly
          favorites.value = parsed.map((post: any) => ({
            ...post,
            author: post.author ? { ...post.author } : undefined
          }))
          favoriteIds.value = new Set(favorites.value.map(p => p.id))
        } catch (e) {
          console.error('Ошибка загрузки избранного:', e)
          favorites.value = []
          favoriteIds.value = new Set()
        }
      }
    }
  }
  
  // Сохранение избранного в localStorage
  const saveFavorites = () => {
    if (process.client) {
      localStorage.setItem('blog_favorites', JSON.stringify(favorites.value))
    }
  }
  
  // Добавить пост в избранное
  const addToFavorites = (post: Post) => {
    if (!favoriteIds.value.has(post.id)) {
      favorites.value.push(post)
      favoriteIds.value.add(post.id)
      saveFavorites()
    }
  }
  
  // Удалить пост из избранного
  const removeFromFavorites = (postId: number) => {
    const index = favorites.value.findIndex(p => p.id === postId)
    if (index > -1) {
      favorites.value.splice(index, 1)
      favoriteIds.value.delete(postId)
      saveFavorites()
    }
  }
  
  // Переключить избранное
  const toggleFavorite = (post: Post) => {
    if (isFavorite(post.id)) {
      removeFromFavorites(post.id)
    } else {
      addToFavorites(post)
    }
  }
  
  // Проверить, в избранном ли пост
  const isFavorite = (postId: number): boolean => {
    return favoriteIds.value.has(postId)
  }
  
  // Получить количество избранных
  const favoritesCount = computed(() => favorites.value.length)
  
  // Загружаем при инициализации на клиенте
  if (process.client) {
    loadFavorites()
  }
  
  return {
    favorites,  // ← убираем readonly
    favoriteIds,  // ← убираем readonly
    favoritesCount,
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    isFavorite,
    loadFavorites
  }
}
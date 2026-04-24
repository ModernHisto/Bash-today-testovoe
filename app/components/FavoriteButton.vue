<template>
  <UButton
    :color="isFavoriteValue ? 'error' : 'neutral'"
    :variant="variant"
    :size="size"
    :icon="isFavoriteValue ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
    :loading="loading"
    @click="handleClick"
  >
    <slot>
      {{ isFavoriteValue ? 'В избранном' : 'В избранное' }}
    </slot>
  </UButton>
</template>

<script setup lang="ts">
import type { Post } from '~/types'

const props = defineProps<{
  post: Post
  variant?: 'solid' | 'outline' | 'ghost' | 'soft' | 'link'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
}>()

const { toggleFavorite, isFavorite } = useFavorites()
const loading = ref(false)

// Вычисляемое свойство для проверки
const isFavoriteValue = computed(() => isFavorite(props.post.id))

const handleClick = () => {
  loading.value = true
  toggleFavorite(props.post)
  
  // Имитация задержки для анимации
  setTimeout(() => {
    loading.value = false
  }, 300)
}
</script>
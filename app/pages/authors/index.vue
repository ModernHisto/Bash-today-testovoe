<template>
  <div class="authors-page">
    <!-- Индикатор загрузки -->
    <div v-if="loading" class="authors-page__loading">
      <div class="loading-spinner">
        <UIcon name="i-heroicons-arrow-path" class="loading-spinner__icon" />
        <p class="loading-spinner__text">Загружаем авторов...</p>
      </div>
    </div>

    <!-- Сообщение об ошибке -->
    <div v-else-if="error" class="authors-page__error">
      <UAlert type="error" :title="error.message" class="authors-page__alert" />
      <div class="authors-page__actions">
        <UButton
          @click="loadAuthors()"
          color="primary"
          class="authors-page__button"
        >
          Повторить загрузку
        </UButton>
      </div>
    </div>

    <!-- Контент -->
    <template v-else>
      <!-- 1. Навигация (хлебные крошки) -->
      <nav class="authors-page__breadcrumbs breadcrumbs">
        <NuxtLink to="/" class="breadcrumbs__link">Главная</NuxtLink>
        <UIcon
          name="i-heroicons-chevron-right"
          class="breadcrumbs__separator"
        />
        <span class="breadcrumbs__current">{{ breadcrumbsTitle }}</span>
      </nav>

      <!-- 2. Заголовок H1 - меняется в зависимости от выбранной категории -->
      <div class="authors-page__title-wrapper">
        <h1 class="authors-page__title">{{ pageTitle }}</h1>
      </div>

      <!-- 3. Два параллельных блока -->
      <div class="authors-layout">
        <!-- Левый блок - список авторов -->
        <div class="authors-layout__left">
          <!-- Нет результатов -->
          <div v-if="authors.length === 0" class="authors-list__empty">
            <UIcon
              name="i-heroicons-user-group"
              class="authors-list__empty-icon"
            />
            <h3 class="authors-list__empty-title">Авторы не найдены</h3>
            <p class="authors-list__empty-text">
              {{
                selectedCategory
                  ? `В категории "${selectedCategory}" пока нет авторов`
                  : "Попробуйте изменить параметры поиска"
              }}
            </p>
            <UButton
              @click="clearAllFilters"
              color="primary"
              variant="ghost"
              class="authors-list__empty-button"
            >
              Сбросить фильтры
            </UButton>
          </div>

          <!-- Список авторов -->
          <div v-else class="authors-list">
            <article
              v-for="author in authors"
              :key="author.id"
              class="author-card"
            >
              <!-- Изображение + имя в одной строке -->
              <NuxtLink
                :to="`/authors/${author.slug}`"
                class="author-card__header"
              >
                <div class="author-card__avatar-wrapper">
                  <UAvatar
                    :src="author.avatar || undefined"
                    :alt="author.name"
                    size="lg"
                    class="author-card__avatar"
                  />
                </div>
                <div class="author-card__info">
                  <h3 class="author-card__name">{{ author.name }}</h3>
                </div>
              </NuxtLink>

              <!-- Описание снизу -->
              <div class="author-card__bio">
                <p class="author-card__bio-text">
                  <span
                    v-if="searchQuery"
                    v-html="
                      highlightText(
                        author.bio || 'Биография пока не добавлена',
                        searchQuery,
                      )
                    "
                  ></span>
                  <span v-else>{{
                    author.bio || "Биография пока не добавлена"
                  }}</span>
                </p>
              </div>
            </article>
          </div>

          <!-- Пагинация -->
          <div
            v-if="pagination && pagination.last_page > 1"
            class="authors-list__pagination"
          >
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

        <!-- Правый блок - поиск и теги -->
        <div class="authors-layout__right">
          <div class="authors-sidebar">
            <!-- Поисковая строка -->
            <div class="authors-sidebar__search">
              <label class="authors-sidebar__label">Найти блог</label>
              <UInput
                v-model="searchQuery"
                placeholder="Найти блог"
                size="lg"
                :loading="searchLoading"
                class="search-input"
                @input="handleSearchInput"
                @keyup.enter="performSearch"
              >
              </UInput>
            </div>

            <!-- Список тегов (категорий) -->
            <div class="authors-sidebar__tags">
              <div class="authors-sidebar__tags-header">
                <label class="authors-sidebar__label">Категории</label>
              </div>

              <div class="tags-list">
                <button
                  v-for="category in availableCategories"
                  :key="category"
                  :class="[
                    'tags-list__item',
                    {
                      'tags-list__item--active': selectedCategory === category,
                    },
                  ]"
                  @click="selectCategory(category)"
                >
                  <span class="tags-list__name">{{ category }}</span>
                  <span class="tags-list__count">({{
                    getCategoryCount(category)
                  }})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { Author, PaginatedResponse } from "../../types";

const { getAuthors } = useAuthors();
const { loading, error, execute } = useAsyncHandler();

const authors = ref<Author[]>([]);
const pagination = ref<PaginatedResponse<Author>["meta"] | null>(null);
const availableCategories = ref<string[]>([
  "Места в Москве",
  "День рождения",
  "Фотосессии",
  "Корпоративы",
  "Свадьба",
]);
const categoryCounts = ref<Record<string, number>>({});
const currentPage = ref(1);
const searchQuery = ref("");
const selectedCategory = ref("");
const searchLoading = ref(false);

// Debounce для поиска
let searchTimeout: NodeJS.Timeout | null = null;

// ✅ Заголовок страницы меняется в зависимости от категории
const pageTitle = computed(() => {
  if (selectedCategory.value) {
    return selectedCategory.value;
  }
  return "Блоги авторов";
});

// ✅ Заголовок хлебных крошек
const breadcrumbsTitle = computed(() => {
  if (selectedCategory.value) {
    return selectedCategory.value;
  }
  return "Авторы";
});

// Загрузка авторов
const loadAuthors = async (page: number = currentPage.value) => {
  const params: {
    page: number;
    per_page: number;
    search?: string;
    category?: string;
  } = {
    page,
    per_page: 12,
  };

  const trimmedSearch = searchQuery.value.trim();
  if (trimmedSearch) {
    params.search = trimmedSearch;
  }

  if (selectedCategory.value) {
    params.category = selectedCategory.value;
  }

  await execute(() => getAuthors(params), {
    onSuccess: (response) => {
      authors.value = response.data;
      pagination.value = response.meta;
      if (response.categories) {
        availableCategories.value = response.categories;
      }
      if (response.categoryCounts) {
        categoryCounts.value = response.categoryCounts;
      }
      searchLoading.value = false;
    },
    onError: () => {
      searchLoading.value = false;
    },
  });
};

// Подсчёт количества авторов в категории
const getCategoryCount = (category: string): number => {
  return categoryCounts.value[category] || 0;
};

// Выбор категории
const selectCategory = (category: string) => {
  if (selectedCategory.value === category) {
    clearCategory();
  } else {
    selectedCategory.value = category;
    currentPage.value = 1;
    loadAuthors(1);
  }
};

// Очистка категории
const clearCategory = () => {
  selectedCategory.value = "";
  currentPage.value = 1;
  loadAuthors(1);
};

// Обработчик ввода в поиске
const handleSearchInput = () => {
  searchLoading.value = true;

  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }

  searchTimeout = setTimeout(() => {
    performSearch();
  }, 500);
};

// Выполнение поиска
const performSearch = () => {
  currentPage.value = 1;
  loadAuthors(1);
};

// Очистка поиска
const clearSearch = () => {
  searchQuery.value = "";
  searchLoading.value = false;
  currentPage.value = 1;
  loadAuthors(1);
};

// Сброс всех фильтров
const clearAllFilters = () => {
  searchQuery.value = "";
  selectedCategory.value = "";
  searchLoading.value = false;
  currentPage.value = 1;
  loadAuthors(1);
};

// Смена страницы
const handlePageChange = (page: number) => {
  currentPage.value = page;
  loadAuthors(page);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

// Подсветка найденного текста
const highlightText = (text: string, search: string): string => {
  if (!search || !search.trim()) return text;

  const searchTerm = search.trim();
  const escapedSearchTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escapedSearchTerm})`, "gi");
  return text.replace(regex, '<mark class="highlight">$1</mark>');
};

// Склонение слова "статья"
function getPostWord(count: number): string {
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) return "статей";
  if (lastDigit === 1) return "статья";
  if (lastDigit >= 2 && lastDigit <= 4) return "статьи";
  return "статей";
}

onUnmounted(() => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
});

await loadAuthors();
</script>

<style scoped>

/* ===== AUTHORS PAGE ===== */
.authors-page__container {
  max-width: 1400px;
}

.authors-page__loading {
  display: flex;
  justify-content: center;
  padding: 5rem 0;
}

.authors-page__error {
  padding: 5rem 0;
}

.authors-page__alert {
  max-width: 600px;
  margin: 0 auto;
}

.authors-page__actions {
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
  margin-bottom: 1.5rem;
  font-size: 1rem;
}

.breadcrumbs__link {
  color: #b4bbc6;
  text-decoration: none;
  transition: color 0.2s;
}

.breadcrumbs__separator {
  width: 1rem;
  height: 1rem;
  color: #b4bbc6;
}

.breadcrumbs__current {
  color: #b4bbc6;
  font-weight: 500;
}

/* ===== 2. TITLE ===== */
.authors-page__title {
  font-size: 30px;
  font-weight: 800;
  color: #3b4453;
  margin: 0 0 2rem 0;
  line-height: 23px;
}

.authors-page__title-wrapper {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;
}

/* ===== 3. LAYOUT (два параллельных блока) ===== */
.authors-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 2.5rem;
}

/* Левый блок - авторы */
.authors-layout__left {
  min-width: 0;
}

/* Правый блок - сайдбар */
.authors-layout__right {
  position: sticky;
  top: 2rem;
  height: fit-content;
  width: 380px;
}

/* ===== AUTHORS LIST ===== */
.authors-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* Пустое состояние */
.authors-list__empty {
  text-align: center;
  padding: 4rem 2rem;
  background: var(--color-neutral-50);
  border-radius: 1rem;
  border: 1px dashed var(--color-neutral-300);
}

.authors-list__empty-icon {
  width: 4rem;
  height: 4rem;
  color: var(--color-neutral-400);
  margin: 0 auto 1rem;
}

.authors-list__empty-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-neutral-700);
  margin: 0 0 0.5rem 0;
}

.authors-list__empty-text {
  color: var(--color-neutral-500);
  margin: 0 0 1.5rem 0;
}

/* Пагинация */
.authors-list__pagination {
  display: flex;
  justify-content: center;
  margin-top: 2.5rem;
}

/* ===== AUTHOR CARD ===== */
.author-card {
  background: white;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
  border: 1px solid var(--color-neutral-200);
}

.author-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border-color: var(--color-neutral-300);
}

/* Шапка карточки - изображение + имя в одной строке */
.author-card__header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  text-decoration: none;
}

.author-card__avatar-wrapper {
  flex-shrink: 0;
}

.author-card__avatar :deep(img) {
  background-color: var(--secondary);
  border-radius: 50%;
  flex-shrink: 0;
  height: 76px;
  margin-right: 14px;
  -o-object-fit: contain;
  object-fit: contain;
  -o-object-position: center;
  object-position: center;
  width: 76px;
}

.author-card__info {
  flex: 1;
  min-width: 0;
}

.author-card__name {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: normal;
  line-height: 24px;
  color: #3b4453;
  text-decoration: none;
}

/* Описание снизу */
.author-card__bio {
  padding: 1rem 1.5rem;
}

.author-card__bio-text {
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--color-neutral-600);
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Подсветка текста */
.author-card__bio-text :deep(.highlight) {
  background: linear-gradient(120deg, #fef08a 0%, #fde047 100%);
  padding: 2px 4px;
  border-radius: 4px;
  color: #000;
  font-weight: 500;
}

/* ===== SIDEBAR ===== */
.authors-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* Поиск */
.authors-sidebar__search {
  background: white;
  padding: 1.5rem;
  border-radius: 1rem;
  border: 1px solid var(--color-neutral-200);
}

.authors-sidebar__search > .authors-sidebar__label {
  position: relative;
  bottom: -20px;
  left: 15px;
  display: block;
  width: max-content;
  font-size: 14px;
  font-weight: 400;
  color: #a5aabe;
  background-color: white;
  margin-bottom: 0.75rem;
}

.authors-sidebar__label {
 font-weight: 700;
    line-height: 24px;
    margin-bottom: 16px;
    font-size: 20px;
    color: #3b4453;
}

/* ===== SEARCH INPUT ===== */
.search-input {
  width: 100%;
}

.search-input__root {
  width: 100%;
}

/* Основная обёртка */
.search-input :deep(input) {
  border-color: transparent !important;
  border-radius: 8px !important;
  height: 50px !important;
  width: 350px;
  padding-right: 20px !important;
  font-size: 1rem;
  background: white;
  transition: all 0.2s ease;
}

.search-input :deep(input):focus {
  border-color: #ff7739 !important;
  border-width: 1px !important;
  border-style: solid !important;
  outline: none !important;
}

/* Если есть иконка */
.search-input :deep(.search-input__leading) {
  padding-left: 16px;
}

.search-input :deep(.search-input__icon) {
  color: var(--color-neutral-400);
  width: 20px;
  height: 20px;
}

/* Контейнер с иконкой */
.search-input :deep(input[class*="has-icon"]) {
  padding-right: 34px !important;
}

/* Теги */
.authors-sidebar__tags {
  background: white;
  padding: 1.5rem;
  border-radius: 1rem;
  border: 1px solid var(--color-neutral-200);
}

.authors-sidebar__tags-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.tags-list {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tags-list__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.625rem 0.875rem;
  background: transparent;
  border: 1px solid var(--color-neutral-200);
  border-radius: 0.5rem;
  font-size: 0.9375rem;
  color: var(--color-neutral-700);
  cursor: pointer;
  transition: all 0.2s;
}

.tags-list__item:hover {
  background: var(--color-neutral-50);
  border-color: var(--color-neutral-300);
}

.tags-list__item--active {
  background: #ff7739 !important;
  color: #fff !important;
  border-color: #ff7739 !important;
}

.tags-list__name {
  font-weight: 500;
}

.tags-list__count {
  padding: 0.125rem 0.5rem;
  color: var(--color-neutral-600);
}

.tags-list__item--active .tags-list__count {
  background: var(--color-primary-100);
  color: var(--color-primary-700);
}

.stats-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: white;
  border-radius: 0.75rem;
  border: 1px solid var(--color-neutral-200);
}

.stats-card--active {
  background: linear-gradient(
    135deg,
    var(--color-primary-50),
    var(--color-primary-100)
  );
  border-color: var(--color-primary-300);
}

.stats-card__icon {
  width: 1.75rem;
  height: 1.75rem;
  color: var(--color-primary-600);
  flex-shrink: 0;
}

.stats-card__content {
  display: flex;
  flex-direction: column;
}

.stats-card__value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-neutral-900);
  line-height: 1.3;
}

.stats-card__label {
  font-size: 0.75rem;
  color: var(--color-neutral-500);
  text-transform: uppercase;
  letter-spacing: 0.05em;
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
  .authors-page {
    padding: 1.5rem 0;
  }

  .authors-page__title {
    font-size: 2.5rem;
  }

  .authors-layout {
    gap: 2rem;
  }
}

@media (max-width: 768px) {
  .authors-page {
    padding: 1rem 0;
  }

  .authors-page__title {
    font-size: 2rem;
    margin-bottom: 1.5rem;
  }

  /* Переключаем на одну колонку */
  .authors-layout {
    grid-template-columns: 1fr;
  }

  .authors-layout__right {
    position: static;
    order: -1;
  }

  .author-card__header {
    padding: 1rem 1.25rem;
  }

  .author-card__bio {
    padding: 0.875rem 1.25rem;
  }
}

@media (max-width: 480px) {
  .authors-page__title {
    font-size: 1.75rem;
  }

  .breadcrumbs {
    margin-bottom: 1rem;
    font-size: 0.75rem;
  }

  .author-card__name {
    font-size: 1.125rem;
  }

  .authors-sidebar__search,
  .authors-sidebar__tags {
    padding: 1.25rem;
  }
}
</style>

<template>
  <div class="layout min-h-screen flex flex-col bg-neutral-50 dark:bg-neutral-950">
    <!-- Шапка с градиентом -->
    <header class="layout__header">
      <nav class="layout__nav">
        <div class="layout__nav-inner">
          <!-- Логотип -->
          <NuxtLink to="/" class="layout__logo">
            <span class="layout__logo-icon">
              <UIcon name="i-heroicons-pencil-square" class="w-7 h-7" />
            </span>
            <span class="layout__logo-text">BlogSpace</span>
          </NuxtLink>
          
          <!-- Навигация -->
          <div class="layout__menu">
            <UButton to="/" variant="ghost" class="layout__menu-item">
              <UIcon name="i-heroicons-home" class="w-5 h-5 mr-2" />
              Главная
            </UButton>
            <UButton to="/authors" variant="ghost" class="layout__menu-item">
              <UIcon name="i-heroicons-users" class="w-5 h-5 mr-2" />
              Авторы
            </UButton>
            
            <!-- Избранное со счётчиком -->
            <UButton to="/favorites" variant="ghost" class="layout__menu-item layout__menu-item--favorites">
              <UIcon name="i-heroicons-heart" class="w-5 h-5 mr-2" />
              Избранное
              <UBadge 
                v-if="favoritesCount > 0"
                color="error" 
                size="xs" 
                class="layout__favorites-badge"
              >
                {{ favoritesCount }}
              </UBadge>
            </UButton>
          </div>
        </div>
      </nav>
    </header>

    <!-- Основной контент -->
    <main class="layout__main">
      <div class="layout__content">
        <slot />
      </div>
    </main>

    <!-- Подвал -->
    <footer class="layout__footer">
      <div class="layout__footer-inner">
        <div class="layout__footer-grid">
          <!-- О блоге -->
          <div class="layout__footer-section">
            <h3 class="layout__footer-title">О блоге</h3>
            <p class="layout__footer-text">
              Копия блога - (https://bash.today/posts/company/list) в рамках тестового задания для ООО Бэш-Тудэй
            </p>
          </div>
          
          <!-- Быстрые ссылки -->
          <div class="layout__footer-section">
            <h3 class="layout__footer-title">Навигация</h3>
            <ul class="layout__footer-links">
              <li>
                <NuxtLink to="/" class="layout__footer-link">Главная</NuxtLink>
              </li>
              <li>
                <NuxtLink to="/authors" class="layout__footer-link">Авторы</NuxtLink>
              </li>
              <li>
                <NuxtLink to="/favorites" class="layout__footer-link">Избранное</NuxtLink>
              </li>
            </ul>
          </div>
          
          <!-- Контакты -->
          <div class="layout__footer-section">
            <h3 class="layout__footer-title">Контакты</h3>
            <p class="layout__footer-text">
              <a href="https://t.me/ModernHisto" target="_blank" class="layout__footer-tg">
                @DaniilKuzmin123
              </a>
              <br>
              <a href="mailto:ObozreBatel@gmail.com" class="layout__footer-email">
                ObozreBatel@gmail.com
              </a>
            </p>
          </div>
        </div>
        
        <!-- Копирайт -->
        <div class="layout__footer-bottom">
          © 2024 BlogSpace. Все права защищены.
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
const { favoritesCount } = useFavorites()
</script>

<style scoped>
/* ===== LAYOUT ===== */
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Header */
.layout__header {
  background: linear-gradient(135deg, var(--color-primary-600) 0%, var(--color-primary-800) 100%);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.layout__nav {
  padding: 1rem 1.5rem;
}

.layout__nav-inner {
  max-width: 72rem;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.layout__logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  transition: opacity 0.2s;
}

.layout__logo:hover {
  opacity: 0.9;
}

.layout__logo-icon {
  color: black;
}

.layout__logo-text {
  font-size: 1.5rem;
  font-weight: 700;
  color: black;
  letter-spacing: -0.02em;
}

.layout__menu {
  display: flex;
  gap: 2rem;
  color: black !important;
}

.layout__menu-item {
  color: black !important;
  text-decoration: none;
}

.layout__menu-item:hover {
  background: rgba(255, 255, 255, 0.1) !important;
}

.layout__menu-item--favorites {
  position: relative;
  display: flex;
  gap: 0.5rem;
}

.layout__favorites-badge {
  display: block;
  width: 20px;
  height: 20px; 
background-color: #ff7739;
border-radius: 100%;
text-align: center;
color: white;
}

/* Main */
.layout__main {
  flex: 1;
  padding: 2rem 1.5rem;
}

/* ✅ Контент с фиксированной шириной 72rem и центрированием */
.layout__content {
  max-width: 1000px;
  margin: 0 auto;
  width: 100%;
}

/* Footer */
.layout__footer {
  background: var(--color-neutral-100);
  border-top: 1px solid var(--color-neutral-200);
  padding: 3rem 1.5rem 1.5rem;
}

.layout__footer-inner {
  max-width: 72rem;
  margin: 0 auto;
}

.layout__footer-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3rem;
  margin-bottom: 3rem;
}

.layout__footer-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-neutral-800);
  margin-bottom: 1rem;
}

.layout__footer-text {
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--color-neutral-600);
  margin: 0;
}

.layout__footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.layout__footer-link {
  font-size: 0.875rem;
  color: var(--color-neutral-600);
  text-decoration: none;
  transition: color 0.2s;
}

.layout__footer-link:hover {
  color: var(--color-primary-600);
}

.layout__footer-email, .layout__footer-tg {
  color: var(--color-primary-600);
  text-decoration: none;
  font-weight: 500;
}

.layout__footer-email:hover {
  text-decoration: underline;
}

.layout__footer-tg:hover {
  text-decoration: underline;
}

.layout__footer-bottom {
  padding-top: 2rem;
  border-top: 1px solid var(--color-neutral-200);
  text-align: center;
  font-size: 0.875rem;
  color: var(--color-neutral-500);
}

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .layout__nav {
    padding: 0.75rem 1rem;
  }
  
  .layout__logo-text {
    font-size: 1.25rem;
  }
  
  .layout__menu-item span:not(.w-5) {
    display: none;
  }
  
  .layout__menu-item .w-5 {
    margin-right: 0 !important;
  }
  
  .layout__main {
    padding: 1.5rem 1rem;
  }
  
  .layout__footer {
    padding: 2rem 1rem 1rem;
  }
  
  .layout__footer-grid {
    grid-template-columns: 1fr;
    gap: 2rem;
    text-align: center;
  }
  
  .layout__footer-links {
    align-items: center;
  }
}

@media (max-width: 480px) {
  .layout__nav-inner {
    gap: 0.5rem;
  }
  
  .layout__menu {
    gap: 0.25rem;
  }
}
</style>
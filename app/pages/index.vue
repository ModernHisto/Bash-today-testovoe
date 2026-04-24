<template>
  <div class="home-page">
    <!-- Hero секция -->
    <section class="home-page__hero">
      <div class="home-page__hero-content">
        <h1 class="home-page__title">Добро пожаловать в BlogSpace</h1>
        <p class="home-page__subtitle">
          Копия блога - (https://bash.today/posts/company/list) в рамках тестового задания для ООО Бэш-Тудэй
        </p>
        <div class="home-page__actions">
          <UButton to="/authors" size="lg" color="primary">
            <UIcon name="i-heroicons-users" class="w-5 h-5 mr-2" />
            Познакомиться с авторами
          </UButton>
        </div>
      </div>
    </section>

    <!-- Популярные категории -->
    <section class="home-page__categories">
      <h2 class="home-page__section-title">Популярные категории</h2>
      <!-- ... -->
    </section>

    <!-- Топ авторы -->
    <section class="home-page__top-authors">
      <div class="home-page__section-header">
        <h2 class="home-page__section-title">Топ авторы</h2>
        <UButton to="/authors" variant="ghost" trailing-icon="i-heroicons-arrow-right">
          Все авторы
        </UButton>
      </div>
      <!-- ... -->
    </section>
  </div>
</template>

<style scoped>
.home-page__hero {
  padding: 3rem 0;
  margin: -2rem 0 2rem;
  background: linear-gradient(135deg, var(--color-primary-50) 0%, var(--color-primary-100) 100%);
  border-radius: 0 0 2rem 2rem;
}

.home-page__hero-content {
  text-align: center;
}

.home-page__title {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, var(--color-primary-600), var(--color-primary-800));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.home-page__subtitle {
  font-size: 1.25rem;
  color: var(--color-neutral-600);
  margin-bottom: 2rem;
}

.home-page__actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.home-page__section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.home-page__section-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-neutral-900);
  margin: 0;
}

.home-page__categories {
  padding: 3rem 0;
}

.home-page__top-authors {
  padding: 3rem 0;
  border-top: 1px solid var(--color-neutral-200);
}

@media (max-width: 768px) {
  .home-page__title {
    font-size: 2rem;
  }
  
  .home-page__subtitle {
    font-size: 1.125rem;
  }
  
  .home-page__section-title {
    font-size: 1.5rem;
  }
  
  .home-page__actions {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
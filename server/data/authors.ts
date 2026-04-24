// server/data/authors.ts

export interface MockAuthor {
  id: number
  name: string
  slug: string
  bio: string
  avatar: string
  posts_count: number
  rating?: number
  categories?: string[]
  created_at: string
  updated_at: string
}

export const mockAuthors: MockAuthor[] = [
  {
    id: 1,
    name: 'Bash Today',
    slug: 'anna-smirnova',
    bio: 'Сервис бронирования качественных площадок для мероприятий. Ежедневно тысячи людей ищут и находят помещения для своих мероприятий через нас. Мы пишем о мероприятиях.',
    avatar: 'https://api.bash.today/assets/avatars/bash-system-avatar.png',
    posts_count: 15,
    rating: 4.8,
    categories: ['Места в Москве', 'Фотосессии'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    name: 'B-Style',
    slug: 'mikhail-petrov',
    bio: 'Много полезных статей из области ивентов, активностей, lifestyle и отдыха',
    avatar: 'https://api.bash.today/storage/uploads/blog/company/21/ah6xHD8xFCTykFLYQMxQ6GDdqrEDc4FlcavrAGk9_sm.jpg',
    posts_count: 8,
    rating: 4.5,
    categories: ['Корпоративы', 'День рождения'],
    created_at: '2024-01-02T00:00:00Z',
    updated_at: '2024-01-02T00:00:00Z'
  },
  {
    id: 3,
    name: 'С дзеном по кухне',
    slug: 'elena-kozlova',
    bio: 'Дизайнер интерфейсов. Рассказываю о UI/UX дизайне и работе с клиентами.',
    avatar: 'https://api.bash.today/storage/uploads/blog/company/29/CklxKNmqRw8tmeFH99iC6bKK1PkUboyYb4upaRwS_sm.jpg',
    posts_count: 12,
    rating: 4.9,
    categories: ['Свадьба', 'Фотосессии'],
    created_at: '2024-01-03T00:00:00Z',
    updated_at: '2024-01-03T00:00:00Z'
  },
  {
    id: 4,
    name: 'SOKSPACE',
    slug: 'alexandr-volkov',
    bio: 'КРАСИВО ОТДЫХАТЬ НЕ ЗАПРЕТИШЬ СОЧНЫЕ ЛОФТЫ В АРЕНДУ',
    avatar: 'https://api.bash.today/storage/uploads/blog/company/16/0HxnWDkrzO5OsUED9p9tBpLAHgNGmdqgISbEAts7_sm.jpg',
    posts_count: 20,
    rating: 4.7,
    categories: ['Корпоративы', 'Места в Москве'],
    created_at: '2024-01-04T00:00:00Z',
    updated_at: '2024-01-04T00:00:00Z'
  },
  {
    id: 5,
    name: 'Национальные праздники',
    slug: 'maria-ivanova',
    bio: 'Фотограф и путешественница. Делюсь историями из поездок и советами по фотографии.',
    avatar: 'https://api.bash.today/storage/uploads/blog/company/18/lCPotJR7R1Vgj2qDPOMnYf1qaVZjFmVUNN3Osjk0_sm.jpg',
    posts_count: 25,
    rating: 5.0,
    categories: ['Свадьба', 'День рождения', 'Фотосессии'],
    created_at: '2024-01-05T00:00:00Z',
    updated_at: '2024-01-05T00:00:00Z'
  },
  {
    id: 6,
    name: 'Идеи на любой праздник',
    slug: 'dmitry-sokolov',
    bio: 'Организатор мероприятий с 5-летним стажем. Специализируюсь на корпоративах и свадьбах.',
    avatar: 'https://api.bash.today/storage/uploads/blog/company/19/PxKLH7QRiL6gcE7SGsnpoDWxJYiva8AUw3YsQQfH_sm.jpg',
    posts_count: 18,
    
    categories: ['Корпоративы', 'Свадьба'],
    created_at: '2024-01-06T00:00:00Z',
    updated_at: '2024-01-06T00:00:00Z'
  }
]

// Список всех доступных категорий
export const availableCategories = [
  'Места в Москве',
  'День рождения',
  'Фотосессии',
  'Корпоративы',
  'Свадьба'
]

// Вспомогательные функции для работы с авторами
export const findAuthorBySlug = (slug: string): MockAuthor | undefined => {
  return mockAuthors.find(author => author.slug === slug)
}

export const filterAuthors = (options: {
  search?: string
  category?: string
}): MockAuthor[] => {
  let filtered = [...mockAuthors]
  
  if (options.search?.trim()) {
    const searchLower = options.search.trim().toLowerCase()
    filtered = filtered.filter(author =>
      author.name.toLowerCase().includes(searchLower) ||
      author.bio.toLowerCase().includes(searchLower)
    )
  }
  
  if (options.category?.trim()) {
    filtered = filtered.filter(author =>
      author.categories?.includes(options.category!)
    )
  }
  
  return filtered
}
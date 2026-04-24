export default defineNuxtConfig({
  future: {
    compatibilityVersion: 4
  },
  
  modules: ['@nuxt/ui'],
  
  icon: {
    clientBundle: {
      scan: true,
      sizeLimitKb: 256
    }
  },
  
  runtimeConfig: {
    public: {
      apiBase: 'http://localhost:3000/api',
      apiTimeout: 30000
    }
  },
})
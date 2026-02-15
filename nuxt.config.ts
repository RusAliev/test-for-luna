// https://nuxt.com/docs/api/configuration/nuxt-config
import type { NuxtConfig } from 'nuxt/schema'

export default defineNuxtConfig({
  modules: ['@pinia/nuxt'],
  ssr: false, // SPA mode
  devtools: { enabled: true },
  compatibilityDate: '2026-02-14',
  app: {
    head: {
      title: 'Notes App',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' }
      ]
    }
  },
  css: ['~/assets/scss/main.scss'],
  nitro: {
    preset: 'node-server',
    publicAssets: [
      {
        baseURL: '/',
        dir: 'public',
        maxAge: 60 * 60 * 24 * 7 // 7 days
      }
    ]
  }
} as NuxtConfig)

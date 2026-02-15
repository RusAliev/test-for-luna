import { createConfigForNuxt } from '@nuxt/eslint-config/flat'
import eslintConfigPrettier from 'eslint-config-prettier/flat'

export default createConfigForNuxt({
  features: {
    stylistic: true
  }
}).append(eslintConfigPrettier)

import { defineConfig } from 'vite'
import { resolve } from 'node:path'

export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    // 게임마다 폴더가 하나씩: 팥죽(맨 위), 흥부네 저울(heungbu/)
    rollupOptions: { input: { main: resolve(import.meta.dirname, 'index.html'), heungbu: resolve(import.meta.dirname, 'heungbu/index.html') } },
  },
})

import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { orderMiddleware } from './server/orders.mjs'

export default defineConfig({
  base: './',
  plugins: [
    vue(),
    {
      name: 'local-orders',
      configureServer(server) { server.middlewares.use(orderMiddleware) },
      configurePreviewServer(server) { server.middlewares.use(orderMiddleware) },
    },
  ],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
})

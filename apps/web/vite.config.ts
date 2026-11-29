import path from 'path'
import { fileURLToPath } from 'url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const __dirname = path.dirname(fileURLToPath(new URL(import.meta.url)))

// Portas do slot 10 do ecossistema GWAN: web 5183, API 3010.
const WEB_PORT = 5183
const API_TARGET = 'http://localhost:3010'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: WEB_PORT,
    // Falha em vez de pular para outra porta: a origem precisa bater com o CORS da API.
    strictPort: true,
    proxy: {
      // API NestJS — `npm run dev:api` na porta 3010
      '/api/v1': { target: API_TARGET, changeOrigin: true },
      '/api/openapi.json': { target: API_TARGET, changeOrigin: true },
      '/api': { target: API_TARGET, changeOrigin: true },
    },
  },
  preview: {
    port: WEB_PORT,
    strictPort: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
})

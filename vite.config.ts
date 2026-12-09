import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Vitest settings live in vitest.config.ts — keeping them here would pull
// vitest's nested vite copy into this config's types and break the build.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})

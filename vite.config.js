import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  plugins: [react(), tailwind()],
  server: { port: 5173, host: true, allowedHosts: ['.trycloudflare.com', '.ngrok-free.app'],
    proxy: { '/api': 'http://localhost:8000', '/uploads': 'http://localhost:8000' } },
})

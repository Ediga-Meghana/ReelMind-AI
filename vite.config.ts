import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // base set per-deployment via env: GH Pages uses /ReelMind-AI/, others use /
  base: process.env.VITE_BASE_PATH || '/',
})

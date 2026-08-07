import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { jsonServerPlugin } from './src/jsonServerPlugin'

export default defineConfig({
  plugins: [vue(), jsonServerPlugin()],
})

import { fileURLToPath, URL } from 'node:url'
import { basename, dirname } from 'node:path'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { prepareAudio } from './scripts/audio.js'

prepareAudio()

// 开发服务器运行中加入新语音包时，避免新句子请求到 SPA 的 HTML 回退页。
const audioDirectory = fileURLToPath(new URL('./audio', import.meta.url))
const watchAudio = {
  name: 'wordflip-audio',
  configureServer(server) {
    function unpack(file) {
      if (dirname(file) !== audioDirectory || !file.endsWith('.zip')) return
      try {
        prepareAudio(basename(file))
      } catch (error) {
        server.config.logger.error(`语音包展开失败：${error.message}`)
      }
    }
    server.watcher.on('add', unpack).on('change', unpack)
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    watchAudio,
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})

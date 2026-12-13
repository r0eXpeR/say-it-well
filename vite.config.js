import { defineConfig } from 'vite'

export default defineConfig({
  // 对应 GitHub Pages 的仓库路径。部署到其他位置时用 BASE_PATH 覆盖，例如 BASE_PATH=/ npm run build
  base: process.env.BASE_PATH || '/say-it-well/',
  build: {
    rollupOptions: { input: ['index.html', '404.html'] }
  }
})

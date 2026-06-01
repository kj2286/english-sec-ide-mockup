import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 배포 경로: https://kj2286.github.io/english-sec-ide-mockup/
// 로컬 개발(npm run dev) 시에는 '/' 가 자동 사용되도록 분기.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/english-sec-ide-mockup/' : '/',
  plugins: [react()],
  server: { port: 5173, strictPort: false },
}));

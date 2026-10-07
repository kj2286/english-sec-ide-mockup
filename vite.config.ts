import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 배포 경로: https://kj2286.github.io/english-sec-ide-mockup/
// 로컬 개발(npm run dev) 시에는 '/' 가 자동 사용되도록 분기.
// VITE_BASE 환경변수로 상대경로 빌드도 가능:
//   VITE_BASE=./ npm run build  →  더블클릭으로 열리는 dist/ 생성
export default defineConfig(({ command }) => ({
  base: process.env.VITE_BASE ?? (command === 'build' ? '/english-sec-ide-mockup/' : '/'),
  plugins: [react()],
  server: { port: 5173, strictPort: false },
}));

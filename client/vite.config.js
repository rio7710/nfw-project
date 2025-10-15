// client/vite.config.js
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost', // ✅ 개발 서버 호스트 명시
    port: 5173,        // ✅ 기본 포트 지정 (명확하게)
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // ✅ 백엔드 API 주소
        changeOrigin: true,              // ✅ origin 헤더 변경 (CORS 회피 목적)
        secure: false,                   // ✅ https 아님
        // ❌ rewrite 제거함: /api 경로를 그대로 유지해야 라우터와 매칭됨
        // rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});

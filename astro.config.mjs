// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://cbnu-molbio.github.io',
  // 한국어는 /news, 나중에 추가할 영어는 /en/news 주소를 씁니다.
  // 영어 페이지를 만들 때 locales에 'en'을 추가하세요.
  i18n: {
    locales: ['ko'],
    defaultLocale: 'ko',
    routing: { prefixDefaultLocale: false },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

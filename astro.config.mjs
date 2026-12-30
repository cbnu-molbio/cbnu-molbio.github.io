// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://cbnu-molbio.github.io',
  // 영어는 /news, 한국어는 /ko/news 주소를 씁니다. 자동 이동은 하지 않습니다.
  i18n: {
    locales: ['en', 'ko'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  // 미리보기 화면 아래를 가리는 개발용 막대를 끕니다.
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
  },
});

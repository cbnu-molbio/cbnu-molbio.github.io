// 사이트 전체 설정

/**
 * 검색 노출 스위치.
 * false: 모든 페이지에 noindex가 들어가 검색 결과에 나오지 않도록 요청합니다.
 * 내용이 모두 채워진 뒤에만 true로 바꾸세요.
 */
export const allowIndexing = false;

/** 메뉴 순서와 주소. 메뉴 이름은 src/i18n/ui.ts의 nav에서 바꿉니다. */
export const menu = [
  { key: 'home', path: '/' },
  { key: 'research', path: '/research/' },
  { key: 'members', path: '/members/' },
  { key: 'publications', path: '/publications/' },
  { key: 'news', path: '/news/' },
  { key: 'gallery', path: '/gallery/' },
  { key: 'labValues', path: '/lab-values/' },
  { key: 'contact', path: '/contact/' },
] as const;

/** "함께하기" 버튼이 이동하는 곳 */
export const joinPath = '/contact/#join';

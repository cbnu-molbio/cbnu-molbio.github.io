// 사이트 전체 설정

/**
 * 정식 공개 스위치.
 * false(꺼짐): 검색에 나오지 않도록 noindex를 넣고, 빈 자리를 "[To be added]" / "[입력 예정]"으로 표시합니다.
 * true(켜짐): noindex를 없애고, 비어 있는 항목과 구성원이 없는 직책을 화면에서 숨깁니다.
 * 내용을 채운 뒤에 true로 바꾸세요.
 */
export const published: boolean = false;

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

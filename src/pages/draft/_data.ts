// 두 시안이 함께 쓰는 자리 표시 문구. 시안을 고른 뒤 삭제합니다.
export const TBD = '[입력 예정]';

export const menu = [
  '홈',
  'Research',
  'Members',
  'Publications',
  'News',
  'Gallery',
  'Lab Values',
  'Contact',
];

export const topics = [1, 2, 3].map((n) => ({
  title: TBD,
  text: TBD,
  photo: `연구 주제 ${n} 사진`,
}));

export const news = [1, 2, 3].map(() => ({ title: TBD, date: TBD }));

export const directions = [
  { label: '주소', value: TBD },
  { label: '이메일', value: TBD },
  { label: '전화', value: TBD },
];

// src/content의 글을 불러와 정렬하고 언어를 합치는 함수 모음
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { isBlank, type Lang, type Localized } from '../i18n';

/** 값이 없는 항목은 항상 맨 뒤로 보내는 정렬 */
function compare(a: number | undefined, b: number | undefined, direction: 1 | -1) {
  if (a === undefined && b === undefined) return 0;
  if (a === undefined) return 1;
  if (b === undefined) return -1;
  return (a - b) * direction;
}

/** 자리가 모자라면 빈 자리(undefined)로 채워 n개를 맞춥니다. */
export function fill<T>(items: T[], n: number): (T | undefined)[] {
  return Array.from({ length: n }, (_, i) => items[i]);
}

export async function getTopics() {
  const items = await getCollection('research');
  return items.sort(
    (a, b) => compare(a.data.order, b.data.order, 1) || a.id.localeCompare(b.id),
  );
}

export async function getMembers() {
  const items = await getCollection('members');
  return items.sort(
    (a, b) => compare(a.data.order, b.data.order, 1) || a.id.localeCompare(b.id),
  );
}

export async function getGallery() {
  const items = await getCollection('gallery');
  return items.sort(
    (a, b) =>
      compare(a.data.date?.getTime(), b.data.date?.getTime(), -1) || b.id.localeCompare(a.id),
  );
}

/** 최신 연도순으로 묶은 논문. 연도가 없는 논문은 맨 뒤. */
export async function getPublicationsByYear() {
  const items = await getCollection('publications');
  items.sort((a, b) => compare(a.data.year, b.data.year, -1) || b.id.localeCompare(a.id));
  const groups: { year: number | undefined; items: typeof items }[] = [];
  for (const item of items) {
    const last = groups.at(-1);
    if (last && last.year === item.data.year) last.items.push(item);
    else groups.push({ year: item.data.year, items: [item] });
  }
  return groups;
}

export interface NewsItem {
  id: string;
  filePath: string | undefined;
  title: Localized;
  summary: Localized;
  image: CollectionEntry<'news'>['data']['image'];
  imageAlt: Localized;
  date: Date | undefined;
  videoUrl: string | undefined;
  english: CollectionEntry<'news'>;
  korean: CollectionEntry<'newsKo'> | undefined;
}

let warnedOrphans = false;

/**
 * 영어 파일(이름.md)을 기준으로 한국어 파일(이름.ko.md)을 합칩니다.
 * 날짜, 사진, 영상은 영어 파일의 값을 쓰고, 비어 있을 때만 한국어 파일의 값을 씁니다.
 */
export async function getNews(): Promise<NewsItem[]> {
  const english = await getCollection('news');
  const korean = new Map((await getCollection('newsKo')).map((e) => [e.id, e]));

  if (!warnedOrphans) {
    warnedOrphans = true;
    const ids = new Set(english.map((e) => e.id));
    for (const e of korean.values())
      if (!ids.has(e.id))
        console.warn(`\n[영어 글 없음] ${e.filePath}: 짝이 되는 ${e.id}.md가 없어 표시하지 않습니다.`);
  }

  return english
    .map((en) => {
      const ko = korean.get(en.id);
      return {
        id: en.id,
        filePath: en.filePath,
        title: { en: en.data.title, ko: ko?.data.title },
        summary: { en: en.data.summary, ko: ko?.data.summary },
        image: en.data.image ?? ko?.data.image,
        imageAlt: { en: en.data.imageAlt, ko: ko?.data.imageAlt },
        date: en.data.date ?? ko?.data.date,
        videoUrl: en.data.videoUrl ?? ko?.data.videoUrl,
        english: en,
        korean: ko,
      };
    })
    .sort(
      (a, b) => compare(a.date?.getTime(), b.date?.getTime(), -1) || b.id.localeCompare(a.id),
    );
}

/** 소식 본문. 한국어 본문이 없으면 영어 본문을 고릅니다. */
export function pickNewsBody(item: NewsItem, lang: Lang) {
  if (lang === 'ko' && item.korean && !isBlank(item.korean.body))
    return { entry: item.korean, lang: 'ko' as Lang, fallback: false };
  if (!isBlank(item.english.body))
    return { entry: item.english, lang: 'en' as Lang, fallback: lang !== 'en' };
  return undefined;
}

type PageName = 'site' | 'home' | 'researchPage' | 'labValues' | 'contact';
const pageFile: Record<PageName, string> = {
  site: 'site',
  home: 'home',
  researchPage: 'research',
  labValues: 'lab-values',
  contact: 'contact',
};

/** 페이지 문구. 파일이 없으면 빈 값으로 처리해 빌드가 멈추지 않게 합니다. */
export async function getPage<T extends PageName>(name: T) {
  const entry = await getEntry(name, pageFile[name]);
  return {
    data: (entry?.data ?? {}) as Partial<CollectionEntry<T>['data']>,
    filePath: entry?.filePath,
  };
}

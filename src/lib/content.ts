// src/content의 글을 불러와 정렬하고 언어를 합치는 함수 모음
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { published } from '../config/site';
import { isBlank, pick, shared, shows, type Lang, type Localized } from '../i18n';
import { warnHidden } from './warn';

/** 값이 없는 항목은 항상 맨 뒤로 보내는 정렬 */
function compare(a: number | undefined, b: number | undefined, direction: 1 | -1) {
  if (a === undefined && b === undefined) return 0;
  if (a === undefined) return 1;
  if (b === undefined) return -1;
  return (a - b) * direction;
}

/** 정식 공개 후에는 이름이나 제목(갤러리는 사진)이 없는 글을 숨기고 경고를 남깁니다. */
function keepFilled<T extends { filePath?: string | undefined }>(
  items: T[],
  missing: string,
  isFilled: (item: T) => boolean,
): T[] {
  if (!published) return items;
  return items.filter((item) => {
    const filled = isFilled(item);
    if (!filled) warnHidden(item.filePath, missing);
    return filled;
  });
}

/**
 * 앞에서부터 n개를 고릅니다. 정식 공개 전에는 모자라는 만큼 빈 자리(undefined)로 채웁니다.
 */
export function fill<T>(items: T[], n: number): (T | undefined)[] {
  if (published) return items.slice(0, n);
  return Array.from({ length: n }, (_, i) => items[i]);
}

export async function getTopics(lang: Lang) {
  const items = keepFilled(
    await getCollection('research'),
    '영어 제목이',
    (e) => !pick(e.data.title, lang).empty,
  );
  return items.sort(
    (a, b) => compare(a.data.order, b.data.order, 1) || a.id.localeCompare(b.id),
  );
}

export async function getMembers(lang: Lang) {
  const items = keepFilled(
    await getCollection('members'),
    '영어 이름이',
    (e) => !pick(e.data.name, lang).empty,
  );
  return items.sort(
    (a, b) => compare(a.data.order, b.data.order, 1) || a.id.localeCompare(b.id),
  );
}

export async function getGallery() {
  const items = keepFilled(await getCollection('gallery'), '사진이', (e) => !!e.data.image);
  return items.sort(
    (a, b) =>
      compare(a.data.date?.getTime(), b.data.date?.getTime(), -1) || b.id.localeCompare(a.id),
  );
}

/** 최신 연도순으로 묶은 논문. 연도가 없는 논문은 맨 뒤. */
export async function getPublicationsByYear() {
  const items = keepFilled(await getCollection('publications'), '제목이', (e) => !!e.data.title);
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
  const all = await getCollection('news');
  const english = keepFilled(all, '영어 제목이', (e) => !!e.data.title);
  const korean = new Map((await getCollection('newsKo')).map((e) => [e.id, e]));

  if (!warnedOrphans) {
    warnedOrphans = true;
    const ids = new Set(all.map((e) => e.id));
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

/** 연락처와 함께하기 문구. 홈과 연락처 페이지가 함께 씁니다. */
export async function getContact(lang: Lang) {
  const { data } = await getPage('contact');
  const address = pick(data.address, lang);
  const email = shared(data.email, lang);
  const phone = shared(data.phone, lang);
  const intro = pick(data.joinIntro, lang);
  const who = pick(data.joinWho, lang);
  const how = pick(data.joinHow, lang);
  const joinEmail = shared(data.joinEmail, lang);
  const faq = (data.faq?.length ? data.faq : [undefined])
    .map((item) => ({ question: pick(item?.question, lang), answer: pick(item?.answer, lang) }))
    .filter(({ question, answer }) => shows(question) && shows(answer));
  return {
    address,
    email,
    phone,
    mapUrl: data.mapUrl,
    intro,
    who,
    how,
    joinEmail,
    faq,
    /** 표시할 연락처가 있는지 */
    hasInfo: shows(address, email, phone) || !!data.mapUrl,
    /** 표시할 함께하기 내용이 있는지 */
    hasJoin: shows(intro, who, how, joinEmail) || faq.length > 0,
  };
}

// 언어 처리에 쓰는 함수 모음
import { ui } from './ui';

export const locales = ['en', 'ko'] as const;
export type Lang = (typeof locales)[number];
export const defaultLang: Lang = 'en';

/** 한 파일 안에 언어별로 저장된 글자 칸 */
export type Localized = Partial<Record<Lang, string>>;

/** 화면에 보여 줄 준비가 끝난 글자 */
export interface Shown {
  text: string;
  /** 실제 글자의 언어 */
  lang: Lang;
  /** 내용이 없어 자리 표시를 보여 주는 경우 */
  empty: boolean;
  /** 한국어가 없어 영어를 대신 보여 주는 경우 */
  fallback: boolean;
}

export const t = (lang: Lang) => ui[lang];

/** 빈 값(없음, 빈 글자, 자리 표시 문구)인지 확인 */
export function isBlank(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value !== 'string') return false;
  const text = value.trim();
  return text === '' || locales.some((l) => ui[l].placeholder === text);
}

/** 언어에 맞는 글자를 고릅니다. 한국어가 없으면 영어, 영어도 없으면 자리 표시. */
export function pick(value: Localized | undefined, lang: Lang): Shown {
  const own = value?.[lang];
  if (own && !isBlank(own)) return { text: own, lang, empty: false, fallback: false };
  const english = value?.[defaultLang];
  if (english && !isBlank(english))
    return { text: english, lang: defaultLang, empty: false, fallback: true };
  return { text: ui[lang].placeholder, lang, empty: true, fallback: false };
}

/** 이메일, 전화처럼 두 언어가 함께 쓰는 값 */
export function shared(value: string | undefined, lang: Lang): Shown {
  const empty = isBlank(value);
  return { text: empty ? ui[lang].placeholder : value!, lang, empty, fallback: false };
}

/** '/news/' → 영어 '/news/', 한국어 '/ko/news/' */
export function href(lang: Lang, path: string): string {
  return lang === defaultLang ? path : `/${lang}${path}`;
}

/** 주소에서 언어 부분을 뺍니다. '/ko/news/' → '/news/' */
export function withoutLang(pathname: string): string {
  const rest = pathname.replace(/^\/ko(?=\/|$)/, '');
  return rest === '' ? '/' : rest;
}

/** 모든 페이지가 두 언어로 만들어지도록 getStaticPaths에서 씁니다. */
export const langPaths = () =>
  locales.map((lang) => ({
    params: { lang: lang === defaultLang ? undefined : lang },
    props: { lang },
  }));

const dateFormat = {
  en: new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }),
  ko: new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long', timeZone: 'UTC' }),
};
/** 영어 January 2, 2027 / 한국어 2027년 1월 2일 */
export const formatDate = (date: Date, lang: Lang) => dateFormat[lang].format(date);

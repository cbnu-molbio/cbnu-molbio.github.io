// 글마다 어떤 항목이 있는지 정의합니다.
// 항목을 바꾸면 .pages.yml(편집 화면 설정)도 함께 바꿔야 합니다.
import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { isBlank } from './i18n';

// 항목이 없거나, null이거나, 빈 글자이면 모두 "비어 있음"으로 봅니다.
const blankToNothing = (value: unknown) => (isBlank(value) ? undefined : value);

const text = z.preprocess(blankToNothing, z.coerce.string().optional()).optional();
const date = z.preprocess(blankToNothing, z.coerce.date().optional()).optional();
const number = z.preprocess(blankToNothing, z.coerce.number().optional()).optional();
const year = z
  .preprocess(blankToNothing, z.coerce.number().int().min(1900).max(2100).optional())
  .optional();
const photo = (image: SchemaContext['image']) =>
  z.preprocess(blankToNothing, image().optional()).optional();

// { en: ..., ko: ... } 언어별 칸
const localized = z
  .preprocess(
    (value) => (typeof value === 'string' ? { en: value } : (value ?? {})),
    z.object({ en: text, ko: text }),
  )
  .optional();

const list = <T extends z.ZodType>(item: T) =>
  z.preprocess((value) => value ?? [], z.array(item)).optional();

const markdown = (folder: string, pattern: string | string[] = '*.md') =>
  glob({
    base: `./src/content/${folder}`,
    pattern,
    // 파일 이름에서 .md와 .ko.md를 뺀 부분이 주소가 됩니다.
    generateId: ({ entry }) => entry.replace(/(\.ko)?\.md$/, ''),
  });

const members = defineCollection({
  loader: markdown('members'),
  schema: ({ image }) =>
    z.object({
      name: localized,
      role: z.enum(['professor', 'postdoc', 'graduate', 'undergraduate', 'alumni']),
      position: localized,
      bio: localized,
      interests: localized,
      nowAt: localized,
      image: photo(image),
      imageAlt: localized,
      email: text,
      website: text,
      order: number,
    }),
});

const research = defineCollection({
  loader: markdown('research'),
  schema: ({ image }) =>
    z.object({
      title: localized,
      summary: localized,
      image: photo(image),
      imageAlt: localized,
      order: number,
    }),
});

const gallery = defineCollection({
  loader: markdown('gallery'),
  schema: ({ image }) =>
    z.object({
      caption: localized,
      image: photo(image),
      imageAlt: localized,
      date,
    }),
});

// 논문은 번역하지 않고 원문을 두 언어에서 똑같이 보여 줍니다.
const publications = defineCollection({
  loader: markdown('publications'),
  schema: z.object({ title: text, authors: text, journal: text, year, doi: text }),
});

// 소식은 언어별 파일입니다. 영어 이름.md, 한국어 이름.ko.md
const newsSchema = ({ image }: SchemaContext) =>
  z.object({
    title: text,
    date,
    summary: text,
    image: photo(image),
    imageAlt: text,
    videoUrl: text,
  });
const news = defineCollection({
  loader: markdown('news', ['*.md', '!*.ko.md']),
  schema: newsSchema,
});
const newsKo = defineCollection({ loader: markdown('news', '*.ko.md'), schema: newsSchema });

// 페이지 문구: src/content/pages 안의 파일 하나가 페이지 하나입니다.
const site = defineCollection({
  loader: markdown('pages', 'site.md'),
  schema: z.object({ name: localized }),
});
const home = defineCollection({
  loader: markdown('pages', 'home.md'),
  schema: ({ image }) =>
    z.object({
      image: photo(image),
      imageAlt: localized,
      headline: localized,
      description: localized,
      peopleText: localized,
    }),
});
const researchPage = defineCollection({
  loader: markdown('pages', 'research.md'),
  schema: z.object({
    motivation: localized,
    questions: list(z.object({ question: localized })),
  }),
});
const labValues = defineCollection({
  loader: markdown('pages', 'lab-values.md'),
  schema: z.object({ professor: localized, members: localized, authorship: localized }),
});
const contact = defineCollection({
  loader: markdown('pages', 'contact.md'),
  schema: z.object({
    address: localized,
    email: text,
    phone: text,
    mapUrl: text,
    joinIntro: localized,
    joinWho: localized,
    joinHow: localized,
    joinEmail: text,
    faq: list(z.object({ question: localized, answer: localized })),
  }),
});

export const collections = {
  members,
  research,
  gallery,
  publications,
  news,
  newsKo,
  site,
  home,
  researchPage,
  labValues,
  contact,
};

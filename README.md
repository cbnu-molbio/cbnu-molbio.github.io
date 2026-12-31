# 연구실 웹사이트

영어와 한국어로 보는 연구실 웹사이트입니다. 내용은 아직 입력 전입니다.

## 내 PC에서 보기

```
npm install
npm run dev
```

브라우저에서 http://localhost:4321 (영어), http://localhost:4321/ko/ (한국어)를 엽니다.

## 자주 바꾸는 곳

| 바꿀 것 | 위치 |
|---|---|
| 구성원, 논문, 소식, 갤러리, 연구 주제 | `src/content/`의 각 폴더 |
| 연구실 이름, 홈, 연구, 연구실 가치, 연락처 문구 | `src/content/pages/` |
| 메뉴와 버튼 이름 | `src/i18n/ui.ts` |
| 색과 글꼴 | `src/styles/theme.css` |
| 정식 공개 스위치 | `src/config/site.ts`의 `published` |

GitHub에 올린 뒤에는 [Pages CMS](https://app.pagescms.org)에서 `src/content/`의 내용을 웹 화면으로 수정할 수 있습니다.

## 정식 공개

내용을 채운 뒤 `src/config/site.ts`의 `published`를 `true`로 바꿉니다.
검색 차단(noindex)이 없어지고, 비어 있는 항목과 구성원이 없는 직책은 화면에서 숨겨집니다.

## 배포

`main`에 올리면 GitHub Actions가 검사와 빌드를 한 뒤 https://cbnu-molbio.github.io 에 공개합니다.
검사나 빌드가 실패하면 공개되지 않고 기존 사이트가 유지됩니다.
Pages CMS에서 저장한 내용도 `main`에 올라가므로 잠시 뒤 사이트에 나타납니다.

## 내용을 넣을 때

- 영어를 먼저 넣고 한국어를 넣습니다. 한국어가 비어 있으면 영어가 대신 나옵니다.
- 소식은 영어 글을 먼저 만든 뒤 그 글에 한국어 번역을 추가합니다.
- 논문은 원문 그대로 한 번만 넣습니다.

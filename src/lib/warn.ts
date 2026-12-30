const warned = new Set<string>();

/** 대체 텍스트가 없는 사진을 파일마다 한 번만 알립니다. 빌드는 계속됩니다. */
export function warnMissingAlt(file: string | undefined, used: string) {
  const key = file ?? used;
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`\n[대체 텍스트 없음] ${key}: "${used}"(으)로 대신합니다.`);
}

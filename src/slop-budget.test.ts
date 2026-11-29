import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

// 땜질 패턴 래칫: 늘면 실패, 줄면 max를 낮추라고 실패한다. 0이 된 항목은 max 0으로 남겨 금지한다
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

const BUDGET = [
  {
    name: 'eslint-disable',
    pattern: /eslint-disable/g,
    dirs: ['src', 'admin/src'],
    max: 18,
    fix: '규칙을 끄지 말고 원인을 고친다. exhaustive-deps는 effect를 이벤트 핸들러로 옮기거나 key로 리마운트하고, 디버그 로그는 console.info/warn을 쓴다',
  },
  {
    name: 'as unknown as',
    pattern: /as unknown as/g,
    dirs: ['src', 'admin/src'],
    max: 0,
    fix: '타입 검사를 끄지 말고 빠진 멤버를 타입 정의(TMap SDK면 src/commons/utils/tmap/types.ts)에 한 번 추가한다',
  },
  {
    name: 'TMap 타이머',
    pattern: /set(Timeout|Interval)\(/g,
    dirs: ['src/components/tmap'],
    max: 11,
    fix: '고정 지연으로 타이밍을 맞추지 않는다. SDK·DOM 준비는 src/commons/utils/tmap/runtime.ts의 waitForTmap()으로, 지도 상태는 TMap 이벤트(idle 등)로 기다린다. 이벤트가 정말 안 오면 재현 조건을 `shortcut:` 주석으로 남긴다',
  },
];

const sourceFiles = (dir: string): string[] =>
  (fs.readdirSync(path.join(ROOT, dir), { recursive: true }) as string[])
    .filter((file) => /\.tsx?$/.test(file) && !/\.(test|stories)\.tsx?$/.test(file))
    .map((file) => path.join(ROOT, dir, file));

const count = (dirs: string[], pattern: RegExp) =>
  dirs
    .flatMap(sourceFiles)
    .reduce((sum, file) => sum + (fs.readFileSync(file, 'utf8').match(pattern)?.length ?? 0), 0);

describe('땜질 패턴 예산', () => {
  it.each(BUDGET)('$name', ({ name, pattern, dirs, max, fix }) => {
    const actual = count(dirs, pattern);
    expect(actual, `${name}이(가) ${max} → ${actual}로 늘었다. ${fix}`).toBeLessThanOrEqual(max);
    expect(
      actual,
      `${name}이(가) ${max} → ${actual}로 줄었다. src/slop-budget.test.ts의 max를 ${actual}로 낮춘다`,
    ).toBe(max);
  });
});

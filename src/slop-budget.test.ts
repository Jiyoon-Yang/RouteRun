import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

// 땜질 패턴 래칫: 늘면 실패, 줄면 max를 낮추라고 실패한다. 0이 된 항목은 max 0으로 남겨 금지한다
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

const BUDGET = [
  {
    name: '이유 없는 eslint-disable',
    pattern: /eslint-disable(?![^\n]* -- )/g,
    dirs: ['src', 'admin/src'],
    max: 0,
    fix: '규칙을 끄지 말고 원인을 고친다(console.info/warn/error는 원래 허용이라 끌 필요가 없다). 정말 꺼야 하면 같은 줄 `-- ` 뒤에 왜 고칠 수 없는지 적는다',
  },
  {
    name: 'eslint-disable(이유 있음)',
    pattern: /eslint-disable[^\n]* -- /g,
    dirs: ['src', 'admin/src'],
    max: 8,
    fix: '이유를 적어도 끄기는 늘리지 않는다. 원인을 고치거나, 정말 새로 필요하면 리뷰에서 이유를 설명하고 max를 올린다',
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
    max: 7,
    fix: '고정 지연으로 타이밍을 맞추지 않는다. SDK·DOM 준비는 src/commons/utils/tmap/runtime.ts의 waitForTmap()으로, 지도 상태는 TMap 이벤트(PascalCase: MoveEnd·ZoomEnd·Idle·Click. 소문자 이름은 오지 않는다)로 기다린다. 이벤트가 정말 안 오면 재현 조건을 `shortcut:` 주석으로 남긴다',
  },
  {
    // 소문자 이름으로 구독해 홈 지도 이동·줌 처리가 한 번도 돌지 않던 버그(2026-11-30)가 다시 생기지 않게 막는다
    name: 'TMap 지도 이벤트 소문자 이름',
    pattern: /bindMapEvents\([^;]*?\[[^\]]*'[a-z]|\.(?:on|off)\??\.?\('[a-z]/g,
    dirs: ['src/components/tmap', 'src/commons/utils/tmap'],
    max: 0,
    fix: "TMap v3 지도 이벤트는 PascalCase만 온다(MoveStart·MoveEnd·ZoomEnd·Idle·Click·ConfigLoad). 'idle'·'dragend'·'click' 같은 소문자 이름은 구독해도 불리지 않는다. 새 이벤트는 브라우저에서 실제로 오는지 확인하고 쓴다",
  },
  {
    // 페이지마다 getUser → redirect를 복사하다 돌아올 경로(next)가 빠진 곳이 생겼다(2026-12-01 정리)
    name: '페이지에서 직접 로그인으로 보내기',
    pattern: /(?<![.\w])redirect\([^)]*(?:'\/login|`\/login|ROUTES\.LOGIN)/g,
    dirs: ['src/app'],
    max: 0,
    fix: '로그인이 필요한 페이지는 첫 줄에서 `const user = await requireUser(돌아올 경로)`(src/lib/supabase/require-user.ts)를 부른다. getUser와 redirect를 직접 쓰지 않는다',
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

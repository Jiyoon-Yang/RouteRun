// 브라우저 확인용 로그인 상태 저장: 열린 Chrome에서 사람이 직접 로그인하면 쿠키를 파일로 남긴다.
// 사용: 앱을 띄운 뒤 `npm run auth:save -- user`(사용자 앱, localhost:3000) 또는 `-- admin`(어드민, localhost:3001)
// 파일은 워크트리와 상관없이 메인 체크아웃의 e2e/.auth/<app>.json 하나에 둔다(gitignore). 로그인 토큰이 들어 있으니 공유하지 않는다.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { chromium } from 'playwright';

const TARGETS = {
  user: 'http://localhost:3000/login',
  admin: 'http://localhost:3001/login',
};
const app = process.argv[2];
const loginUrl = TARGETS[app];
if (!loginUrl) {
  console.error('사용: npm run auth:save -- user|admin');
  process.exit(1);
}

const gitCommonDir = execFileSync(
  'git',
  ['rev-parse', '--path-format=absolute', '--git-common-dir'],
  {
    encoding: 'utf8',
  },
).trim();
const out = path.join(path.dirname(gitCommonDir), 'e2e', '.auth', `${app}.json`);

// 구글은 자동화 표시가 붙은 새 브라우저의 로그인을 막는다("안전하지 않은 브라우저"). 그래서 고정 프로필 + 자동화 표시 제거로 연다
const context = await chromium.launchPersistentContext(
  path.join(path.dirname(out), 'chrome-profile'),
  {
    channel: 'chrome',
    headless: false,
    ignoreDefaultArgs: ['--enable-automation'],
    args: ['--disable-blink-features=AutomationControlled'],
  },
);
// 시간 초과 등으로 중간에 실패해도 Chrome 창이 남지 않게 닫는다
try {
  const page = context.pages()[0] ?? (await context.newPage());
  // 프로필에 남은 다른 앱의 localhost 세션으로 /login을 바로 지나쳐 엉뚱한 세션을 저장하지 않게 지운다(구글 쿠키는 둔다)
  await context.clearCookies({ domain: 'localhost' });
  await page.goto(loginUrl);
  console.info('열린 브라우저에서 로그인하세요. 로그인 화면을 벗어나면 저장합니다(5분 대기).');
  console.info('사용자 앱은 구글 로그인만 쓴다. 게스트 로그인은 운영 DB에 계정을 새로 만든다.');

  const { origin } = new URL(loginUrl);
  // OAuth 중에는 다른 도메인·/auth/callback을 거친다. 앱으로 돌아와 /login·/auth 밖에 도착하면 로그인 완료로 본다
  await page.waitForURL(
    (url) => url.origin === origin && !/^\/(login|auth)(\/|$)/.test(url.pathname),
    { timeout: 5 * 60_000 },
  );
  await page.waitForLoadState('networkidle');

  // 프로필에는 구글 계정 쿠키도 있다. 새면 계정이 위험하니 앱(localhost) 쿠키만 남긴다
  const state = await context.storageState();
  state.cookies = state.cookies.filter((cookie) => cookie.domain === 'localhost');
  state.origins = state.origins.filter(({ origin: o }) => new URL(o).hostname === 'localhost');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(state, null, 2), { mode: 0o600 });
  // mode는 새 파일에만 적용된다. 덮어쓴 기존 파일도 본인만 읽게 맞춘다
  fs.chmodSync(out, 0o600);
  console.info(`저장: ${out}`);
} finally {
  await context.close();
}

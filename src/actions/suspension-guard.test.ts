import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// 'use server' 파일의 export 함수는 클라이언트가 직접 부를 수 있다. 쓰기 Action이 정지 검사를 빠뜨리지 않게 구조로 검사한다
// 실제 동작(정지면 막히는지)은 permission.test.ts가 본다
const NO_SUSPENSION_CHECK: Record<string, string> = {
  signInWithGoogle: '로그인은 정지와 상관없이 허용',
  linkGoogleAccount: '로그인은 정지와 상관없이 허용',
  signInAnonymously: '로그인은 정지와 상관없이 허용',
  agreeToTermsAction: '로그인 절차(약관 동의)',
  signOut: '로그아웃은 허용',
  deleteAccount: '탈퇴는 허용',
  deleteCourseAction: '삭제는 막지 않는다',
  deleteTrackAction: '삭제는 막지 않는다',
  checkNicknameAction: '조회',
  updateNicknameAction: '정지 차단 대상(작성·수정·좋아요·제보)에 닉네임 변경은 없다',
};

const ACTIONS_DIR = path.dirname(fileURLToPath(import.meta.url));

const serverModules = fs
  .readdirSync(ACTIONS_DIR)
  .filter((file) => /\.tsx?$/.test(file) && !file.endsWith('.test.ts'))
  .map((file) => ({
    file,
    source: ts.createSourceFile(
      file,
      fs.readFileSync(path.join(ACTIONS_DIR, file), 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    ),
  }))
  .filter(({ source }) => {
    const first = source.statements[0];
    return (
      !!first &&
      ts.isExpressionStatement(first) &&
      ts.isStringLiteral(first.expression) &&
      first.expression.text === 'use server'
    );
  });

function callsIsSuspended(node: ts.Node): boolean {
  if (
    ts.isCallExpression(node) &&
    ts.isIdentifier(node.expression) &&
    node.expression.text === 'isSuspended'
  )
    return true;
  return ts.forEachChild(node, callsIsSuspended) ?? false;
}

const exportedActions = serverModules.flatMap(({ file, source }) =>
  source.statements
    .filter(
      (s): s is ts.FunctionDeclaration =>
        ts.isFunctionDeclaration(s) &&
        !!ts.getModifiers(s)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword),
    )
    .map((fn) => ({ file, name: fn.name?.text ?? '(익명)', fn })),
);

describe('사용자 앱 쓰기 Action은 정지 유저를 막는다', () => {
  it('검사할 Action이 있다', () => {
    expect(exportedActions.length).toBeGreaterThan(0);
  });

  it.each(exportedActions.filter(({ name }) => !(name in NO_SUSPENSION_CHECK)))(
    '$file $name',
    ({ fn }) => {
      expect(
        callsIsSuspended(fn),
        '세션 확인 직후 `await isSuspended(supabase)`로 막고 SUSPENDED_MESSAGE를 돌려준다(확인 실패도 막힌다). 정지와 상관없는 Action이면 이 파일의 NO_SUSPENSION_CHECK에 이유와 함께 넣는다. 쓰기라면 permission.test.ts의 정지 목록에도 추가한다',
      ).toBe(true);
    },
  );

  it('예외 목록에 없어진 Action이 남아 있지 않다', () => {
    const names = new Set(exportedActions.map(({ name }) => name));
    expect(Object.keys(NO_SUSPENSION_CHECK).filter((name) => !names.has(name))).toEqual([]);
  });

  it("'use server' 파일은 export async function으로만 Action을 내보낸다", () => {
    // `export const x = async () => {}`나 re-export는 위 검사를 피해 간다
    const bypass = serverModules.flatMap(({ file, source }) =>
      source.statements
        .filter(
          (s) =>
            (ts.isExportDeclaration(s) && !s.isTypeOnly) ||
            ts.isExportAssignment(s) ||
            (ts.isVariableStatement(s) &&
              !!ts.getModifiers(s)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)),
        )
        .map((s) => `${file}: ${s.getText().slice(0, 60)}`),
    );
    expect(bypass).toEqual([]);
  });
});

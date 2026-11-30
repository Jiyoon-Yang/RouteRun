import { redirect } from 'next/navigation';

import { ROUTES } from '@/commons/constants/url';

import { createClient } from './server';

import type { User } from '@supabase/supabase-js';

/**
 * 로그인이 필요한 페이지(Server Component)의 첫 줄. 세션이 없으면 로그인 후 `returnTo`로 돌아오게 보낸다.
 * 미들웨어가 먼저 막지만, 페이지에서 한 번 더 확인해 `user`를 얻는다.
 */
export async function requireUser(returnTo: string): Promise<User> {
  const {
    data: { user },
    error,
  } = await createClient().auth.getUser();

  if (!user) {
    if (error) console.error('[requireUser] getUser 실패:', error.message);
    redirect(`${ROUTES.LOGIN}?next=${encodeURIComponent(returnTo)}`);
  }
  return user;
}

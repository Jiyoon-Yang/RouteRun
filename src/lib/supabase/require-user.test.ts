import { redirect } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requireUser } from './require-user';
import { createClient } from './server';

vi.mock('next/navigation', () => ({
  redirect: vi.fn(() => {
    throw new Error('NEXT_REDIRECT');
  }),
}));
vi.mock('./server', () => ({ createClient: vi.fn() }));

function mockUser(user: { id: string } | null) {
  vi.mocked(createClient).mockReturnValue({
    auth: { getUser: async () => ({ data: { user }, error: null }) },
  } as never);
}

describe('requireUser', () => {
  beforeEach(() => vi.clearAllMocks());

  it('세션이 있으면 유저를 돌려준다', async () => {
    mockUser({ id: 'u1' });
    await expect(requireUser('/mypage')).resolves.toEqual({ id: 'u1' });
    expect(redirect).not.toHaveBeenCalled();
  });

  it('세션이 없으면 돌아올 경로를 붙여 로그인으로 보낸다', async () => {
    mockUser(null);
    await expect(requireUser('/courses/a b/edit')).rejects.toThrow('NEXT_REDIRECT');
    expect(redirect).toHaveBeenCalledWith('/login?next=%2Fcourses%2Fa%20b%2Fedit');
  });
});

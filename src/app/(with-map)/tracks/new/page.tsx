import { redirect } from 'next/navigation';

import { ROUTES } from '@/commons/constants/url';
import { TrackSubmit } from '@/components/tracks-submit';
import { requireUser } from '@/lib/supabase/require-user';
import { isGuestWriteLimitReached } from '@/services/user/userService';

export default async function TrackNewPage() {
  const user = await requireUser(ROUTES.TRACKS.NEW);

  if (user.is_anonymous === true && (await isGuestWriteLimitReached(user.id))) {
    redirect('/mypage?error=guest_limit_exceeded');
  }

  return <TrackSubmit mode="new" />;
}

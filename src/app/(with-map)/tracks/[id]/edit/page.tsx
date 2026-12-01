import { notFound, redirect } from 'next/navigation';

import { ROUTES } from '@/commons/constants/url';
import { TrackSubmit } from '@/components/tracks-submit';
import { requireUser } from '@/lib/supabase/require-user';
import { fetchTrackDetail } from '@/services/track/trackDetailService';

interface TrackEditPageProps {
  params: { id: string };
}

export default async function TrackEditPage({ params }: TrackEditPageProps) {
  const fetchedData = await fetchTrackDetail(params.id);

  if (!fetchedData) {
    notFound();
  }

  const user = await requireUser(ROUTES.TRACKS.EDIT(params.id));

  if (user.id !== fetchedData.track.user_id) {
    redirect(ROUTES.TRACKS.DETAIL(params.id));
  }

  return <TrackSubmit mode="edit" trackId={params.id} initialData={fetchedData} />;
}

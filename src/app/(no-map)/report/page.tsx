import { ROUTES } from '@/commons/constants/url';
import { parseReportTarget } from '@/commons/utils/report-target';
import { ReportPage } from '@/components/report';
import { requireUser } from '@/lib/supabase/require-user';

export default async function Page({
  searchParams,
}: {
  searchParams: { target?: string | string[] };
}) {
  await requireUser(ROUTES.REPORT);

  // ?target=route:<id>면 게시물 신고, 형식이 틀리면 일반 제보로 연다
  return <ReportPage target={parseReportTarget(searchParams.target) ?? undefined} />;
}

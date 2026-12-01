import { notFound, redirect } from 'next/navigation';

import { ROUTES } from '@/commons/constants/url';
import { CourseSubmit } from '@/components/courses-submit';
import { requireUser } from '@/lib/supabase/require-user';
import { fetchCourseDetail } from '@/services/course/courseDetailService';

interface CourseEditPageProps {
  params: { id: string };
}

export default async function CourseEditPage({ params }: CourseEditPageProps) {
  const fetchedData = await fetchCourseDetail(params.id);

  if (!fetchedData) {
    notFound();
  }

  const user = await requireUser(ROUTES.COURSES.EDIT(params.id));

  if (user.id !== fetchedData.course.user_id) {
    redirect(ROUTES.COURSES.DETAIL(params.id));
  }

  return <CourseSubmit mode="edit" courseId={params.id} initialData={fetchedData} />;
}

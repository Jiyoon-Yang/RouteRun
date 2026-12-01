/**
 * CoursesDetail — 코스 상세 화면
 * 버전: 2.0.0 · 수정: 2026-04-16
 * 체크리스트:
 * - [x] CSS Module 클래스만 사용
 * - [x] 텍스트 상수 분리
 * - [x] 공용 Icon 컴포넌트만 사용
 * - [x] 인라인 스타일 미사용
 * - [x] 피그마 메타데이터 구조 기준으로 섹션 반영
 * - [x] 캐러셀/좋아요 상태 UI 반영
 */

'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { A11y, Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import 'swiper/css';
import 'swiper/css/navigation';

import { Badge } from '@/commons/components/badge';
import { Icon } from '@/commons/components/icons';
import { ROUTES } from '@/commons/constants/url';
import { Header } from '@/commons/layout/header';
import { useToast } from '@/commons/providers/toast/toast.provider';
import type { Route } from '@/commons/types/routerun';
import { formatDistanceKm as formatCourseDistanceKm } from '@/commons/utils/distance/format';
import { filterNonemptyImageUrls } from '@/commons/utils/image/filter';
import { getCourseDescriptionDisplay } from '@/commons/utils/text/display';
import { ContentReportLink } from '@/components/report/content-report-link';
import { TmapCourseDetail } from '@/components/tmap/course-detail';

import { useCourseDetailLikes } from './hooks/useCourseDetailLikes';
import styles from './styles.module.css';
import { buildCarouselNavButtonClassNames } from './utils/course-detail-display';

type CoursesDetailProps = {
  course: Route;
  authorNickname: string;
  location: string;
  canEdit?: boolean;
};

export function CoursesDetail({
  course,
  authorNickname,
  location,
  canEdit = false,
}: CoursesDetailProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const distanceText = formatCourseDistanceKm(course.distance_meters);
  const { showToast } = useToast();
  const { isCourseLiked, getCourseLikeCount, toggleCourseLike } = useCourseDetailLikes(course);
  const isLiked = isCourseLiked(course.id);
  const likesCount = getCourseLikeCount(course.id);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  useEffect(() => {
    if (searchParams.get('registered') !== 'true') return;
    showToast('코스 등록이 완료되었습니다!', 'success');
    router.replace(`/courses/${course.id}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 등록 직후 한 번만. deps를 넣으면 replace가 끝나기 전 다시 돌아 토스트가 두 번 뜰 수 있다
  }, []);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('링크가 복사되었습니다', 'success');
    } catch {
      showToast('링크 복사에 실패했습니다', 'failed');
    }
  };
  const descriptionText = getCourseDescriptionDisplay(course.description, '설명이 없습니다.');
  const imageUrls = filterNonemptyImageUrls(course.image_urls);
  const hasImages = imageUrls.length > 0;
  const carouselLabels = imageUrls.map((_, idx) => `코스 이미지 ${idx + 1}`);
  const { prev: prevButtonClass, next: nextButtonClass } = buildCarouselNavButtonClassNames(
    course.id,
  );

  return (
    <main className={styles.container}>
      <Header
        title="코스 상세"
        showRightIcon={canEdit}
        rightIconName="pencil"
        rightIconAriaLabel="코스 수정"
        onRightIconClick={() => {
          router.push(ROUTES.COURSES.EDIT(course.id));
        }}
        onLeftIconClick={() => {
          router.back();
        }}
      />
      <div className={styles.scrollArea}>
        <section className={styles.mapPreview} aria-label="[MAP PREVIEW]">
          <TmapCourseDetail key={course.id} course={course} mapLabel="[MAP PREVIEW]" />
        </section>

        <article className={styles.content}>
          <section className={styles.userSection} aria-label="작성자 정보">
            <div className={styles.userRow}>
              <div className={styles.avatarWrap} aria-hidden>
                <Icon name="userRound" color="var(--color-white-500)" />
              </div>
              <p className={styles.userName}>{authorNickname}</p>
            </div>
          </section>

          <section className={styles.summarySection} aria-label="코스 요약 정보">
            <div className={styles.titleRow}>
              <div className={styles.titleGroup}>
                <Badge kind="course" size="m" />
                <h2 className={styles.courseTitle}>{course.title}</h2>
              </div>
              <div className={styles.actionsGroup}>
                <button
                  type="button"
                  className={styles.shareButton}
                  aria-label="링크 공유"
                  onClick={handleShare}
                >
                  <Icon name="share2" color="var(--color-grey-500)" />
                </button>
                <button
                  type="button"
                  className={styles.likeButton}
                  aria-pressed={isLiked}
                  aria-label={isLiked ? '코스 좋아요 취소' : '코스 좋아요'}
                  onClick={() => toggleCourseLike(course.id)}
                >
                  <Icon name={isLiked ? 'heartFilled' : 'heart'} color="var(--color-red-500)" />
                  <span className={styles.likeCount}>{likesCount}</span>
                </button>
              </div>
            </div>

            <div className={styles.metaRow}>
              <span className={styles.distance}>거리: {distanceText}</span>
              <span className={styles.separator} aria-hidden>
                |
              </span>
              <span className={styles.roundTripBadge}>
                {course.is_round_trip ? '왕복코스' : '편도코스'}
              </span>
              <span className={styles.separator} aria-hidden>
                |
              </span>
              <span className={styles.locationWrap}>
                <span className={styles.locationIcon} aria-hidden>
                  <Icon name="mapPin" size={16} color="var(--color-grey-500)" />
                </span>
                <span className={styles.location}>{location}</span>
              </span>
            </div>
            {course.is_hidden && (
              <p className={styles.hiddenNotice}>
                운영 정책에 따라 숨겨진 코스예요. 나에게만 보여요.
              </p>
            )}
          </section>
          <section className={styles.descriptionSection} aria-label="설명">
            <h3 className={styles.sectionTitle}>설명</h3>
            <p className={styles.description}>{descriptionText}</p>
          </section>

          <section className={styles.imageSection} aria-label="이미지">
            <h3 className={styles.sectionTitle}>이미지</h3>
            {hasImages ? (
              <div className={styles.carousel}>
                <div className={styles.carouselViewport}>
                  <Swiper
                    className={styles.carouselTrack}
                    modules={[Navigation, A11y]}
                    spaceBetween={0}
                    slidesPerView={1}
                    navigation={{
                      prevEl: `.${prevButtonClass}`,
                      nextEl: `.${nextButtonClass}`,
                    }}
                    onSlideChange={(swiper) => setActiveSlideIndex(swiper.realIndex)}
                    aria-label="코스 이미지 캐러셀"
                  >
                    {carouselLabels.map((imageLabel, index) => {
                      return (
                        <SwiperSlide key={imageLabel} className={styles.carouselSlide}>
                          <figure
                            className={styles.carouselItem}
                            aria-label={`코스 이미지 ${index + 1}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element -- 슬라이드 원본 사진. next/image로 바꾸면 Vercel 이미지 최적화 사용량과 상세 LCP가 달라져 npm run perf 비교 후 바꾼다 */}
                            <img
                              src={imageUrls[index]}
                              alt={`코스 이미지 ${index + 1}`}
                              className={styles.carouselImage}
                            />
                            <span className={styles.carouselCaption}>{imageLabel}</span>
                          </figure>
                        </SwiperSlide>
                      );
                    })}
                  </Swiper>

                  <div className={styles.carouselControls}>
                    <button
                      type="button"
                      className={`${styles.carouselButton} ${prevButtonClass}`}
                      aria-label="이전 이미지"
                    >
                      <Icon name="chevronLeft" size={16} color="var(--color-black-900)" />
                    </button>
                    <button
                      type="button"
                      className={`${styles.carouselButton} ${nextButtonClass}`}
                      aria-label="다음 이미지"
                    >
                      <Icon name="chevronRight" size={16} color="var(--color-black-900)" />
                    </button>
                  </div>

                  <div className={styles.carouselIndicators} aria-label="이미지 위치 표시">
                    {imageUrls.map((_, index) => (
                      <span
                        key={`indicator-${index + 1}`}
                        className={
                          index === activeSlideIndex ? styles.indicatorActive : styles.indicator
                        }
                        aria-hidden
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className={styles.emptyImageCard} role="status" aria-live="polite">
                <p className={styles.emptyImageTitle}>등록된 이미지가 없습니다</p>
              </div>
            )}
          </section>

          {/* 본인 글은 신고하지 않는다 */}
          {!canEdit && <ContentReportLink target={{ type: 'route', id: course.id }} />}
        </article>
      </div>
    </main>
  );
}

export default CoursesDetail;

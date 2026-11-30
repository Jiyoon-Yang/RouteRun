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
import type { Track } from '@/commons/types/routerun';
import { filterNonemptyImageUrls } from '@/commons/utils/image/filter';
import { getCourseDescriptionDisplay } from '@/commons/utils/text/display';
import { ContentReportLink } from '@/components/report/content-report-link';
import TmapTrackDetail from '@/components/tmap/track-detail';

import { useTrackDetailLikes } from './hooks/useTrackDetailLikes';
import styles from './styles.module.css';
import { buildTrackCarouselNavButtonClassNames } from './utils/track-detail-display';

type TracksDetailProps = {
  track: Track;
  authorNickname: string;
  location: string;
  canEdit?: boolean;
};

export function TracksDetail({
  track,
  authorNickname,
  location,
  canEdit = false,
}: TracksDetailProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { isTrackLiked, getTrackLikeCount, toggleTrackLike } = useTrackDetailLikes(track);
  const isLiked = isTrackLiked(track.id);
  const likesCount = getTrackLikeCount(track.id);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  useEffect(() => {
    if (searchParams.get('registered') !== 'true') return;
    showToast('트랙 등록이 완료되었습니다!', 'success');
    router.replace(`/tracks/${track.id}`, { scroll: false });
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

  const descriptionText = getCourseDescriptionDisplay(track.description, '설명이 없습니다.');
  const imageUrls = filterNonemptyImageUrls(track.image_urls);
  const hasImages = imageUrls.length > 0;
  const carouselLabels = imageUrls.map((_, idx) => `트랙 이미지 ${idx + 1}`);
  const { prev: prevButtonClass, next: nextButtonClass } = buildTrackCarouselNavButtonClassNames(
    track.id,
  );

  return (
    <main className={styles.container}>
      <Header
        title="트랙 상세"
        showRightIcon={canEdit}
        rightIconName="pencil"
        rightIconAriaLabel="트랙 수정"
        onRightIconClick={() => {
          router.push(ROUTES.TRACKS.EDIT(track.id));
        }}
        onLeftIconClick={() => {
          router.back();
        }}
      />
      <div className={styles.scrollArea}>
        <section className={styles.mapPreview} aria-label="[MAP PREVIEW]">
          <TmapTrackDetail key={track.id} track={track} mapLabel="[MAP PREVIEW]" />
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

          <section className={styles.summarySection} aria-label="트랙 요약 정보">
            <div className={styles.titleRow}>
              <div className={styles.titleGroup}>
                <Badge kind="track" size="m" />
                <h2 className={styles.trackTitle}>{track.title}</h2>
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
                  aria-label={isLiked ? '트랙 좋아요 취소' : '트랙 좋아요'}
                  onClick={() => toggleTrackLike(track.id)}
                >
                  <Icon name={isLiked ? 'heartFilled' : 'heart'} color="var(--color-red-500)" />
                  <span className={styles.likeCount}>{likesCount}</span>
                </button>
              </div>
            </div>

            <div className={styles.metaRow}>
              <span className={styles.distance}>거리: {track.distance_meters}m</span>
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
            {track.is_hidden && (
              <p className={styles.hiddenNotice}>
                운영 정책에 따라 숨겨진 트랙이에요. 나에게만 보여요.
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
                    aria-label="트랙 이미지 캐러셀"
                  >
                    {carouselLabels.map((imageLabel, index) => (
                      <SwiperSlide key={imageLabel} className={styles.carouselSlide}>
                        <figure
                          className={styles.carouselItem}
                          aria-label={`트랙 이미지 ${index + 1}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- 슬라이드 원본 사진. next/image로 바꾸면 Vercel 이미지 최적화 사용량과 상세 LCP가 달라져 npm run perf 비교 후 바꾼다 */}
                          <img
                            src={imageUrls[index]}
                            alt={`트랙 이미지 ${index + 1}`}
                            className={styles.carouselImage}
                          />
                          <span className={styles.carouselCaption}>{imageLabel}</span>
                        </figure>
                      </SwiperSlide>
                    ))}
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
          {!canEdit && <ContentReportLink target={{ type: 'track', id: track.id }} />}
        </article>
      </div>
    </main>
  );
}

export default TracksDetail;

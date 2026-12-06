'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import styles from './MainBanner.module.scss';
import { contentfulClient } from '../../../../util/contentful';

export interface BannerItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  imageUrl: string;
  linkUrl?: string;
  order?: number;
}

const DEFAULT_BANNERS: BannerItem[] = [
  {
    id: 'default-1',
    badge: '전국 인기 여행지 01',
    title: '지금은 제주 여행을 추천해요!',
    description: '은빛 억새와 새콤한 감귤 따기, 늦가을 제주가 딱이에요',
    imageUrl: '/imgs/default_main_img.png',
    linkUrl: '/post',
  },
];

export default function MainBanner() {
  const router = useRouter();
  const [banners, setBanners] = useState<BannerItem[]>(DEFAULT_BANNERS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    async function fetchBanners() {
      if (!contentfulClient) return;

      try {
        const response = await contentfulClient.getEntries({
          content_type: 'banner',
        });

        if (response && response.items && response.items.length > 0) {
          const cmsItems: BannerItem[] = response.items.map((entry: any) => ({
            id: entry.sys.id,
            badge: entry.fields.badge || '전국 인기 여행지',
            title: entry.fields.title || '',
            description: entry.fields.description || '',
            imageUrl: entry.fields.image?.fields?.file?.url
              ? `https:${entry.fields.image.fields.file.url}`
              : '/imgs/default_main_img.png',
            linkUrl: entry.fields.linkUrl || '',
            order: typeof entry.fields.order === 'number' ? entry.fields.order : 999,
          }));

          cmsItems.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
          setBanners(cmsItems);
          setCurrentIndex(0);
        }
      } catch (err) {
        console.log('CMS 배너 로드 실패로 기본 배너를 표시합니다:', err);
      }
    }

    fetchBanners();
  }, []);

  const total = banners.length;

  const handlePrev = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (total <= 1) return;
      setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
    },
    [total]
  );

  const handleNext = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (total <= 1) return;
      setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
    },
    [total]
  );

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = setInterval(() => {
      handleNext();
    }, 5000);
    return () => clearInterval(timer);
  }, [handleNext, isPaused, total]);

  const handleCardClick = (banner: BannerItem) => {
    if (banner.linkUrl) {
      router.push(banner.linkUrl);
    }
  };

  const prevIndex = (currentIndex - 1 + total) % total;
  const nextIndex = (currentIndex + 1) % total;

  const renderCard = (banner: BannerItem, position: 'prev' | 'current' | 'next') => {
    const isCurrent = position === 'current';
    const onCardClick = () => {
      if (position === 'prev') handlePrev();
      else if (position === 'next') handleNext();
      else handleCardClick(banner);
    };

    return (
      <div
        key={`${position}-${banner.id}`}
        className={`${styles.bannerCard} ${isCurrent ? styles.activeCard : styles.sideCard}`}
        style={{
          backgroundImage: `url(${banner.imageUrl})`,
          cursor: isCurrent && !banner.linkUrl ? 'default' : 'pointer',
        }}
        onClick={onCardClick}
      >
        <div className={styles.bottomOverlayBar}>
          <div className={styles.textGroup}>
            <span className={styles.badge}>{banner.badge}</span>
            <h2 className={styles.title}>{banner.title}</h2>
            <p className={styles.description}>{banner.description}</p>
          </div>

          {isCurrent && (
            <div className={styles.controlsGroup} onClick={(e) => e.stopPropagation()}>
              <span className={styles.pageIndicator}>
                {currentIndex + 1} / {total}
              </span>
              <div className={styles.buttons}>
                <button type="button" onClick={handlePrev} aria-label="이전 배너">
                  ‹
                </button>
                <button type="button" onClick={handleNext} aria-label="다음 배너">
                  ›
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <section
      className={styles.bannerSection}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className={styles.carouselTrack}>
        {total > 1 && renderCard(banners[prevIndex], 'prev')}
        {renderCard(banners[currentIndex], 'current')}
        {total > 1 && renderCard(banners[nextIndex], 'next')}
      </div>
    </section>
  );
}
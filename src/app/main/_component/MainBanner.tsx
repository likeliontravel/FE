'use client';

import React, { useState, useEffect, useCallback } from 'react';
import styles from './MainBanner.module.scss';
import { contentfulClient } from '../../../../util/contentful';

export interface BannerItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  imageUrl: string;
}

const DEFAULT_BANNERS: BannerItem[] = [
  {
    id: '1',
    badge: '전국 인기 여행지 01',
    title: '지금은 제주 여행을 추천해요!',
    description: '은빛 억새와 새콤한 감귤 따기, 늦가을 제주가 딱이에요',
    imageUrl: '/imgs/default_main_img.png',
  },
  {
    id: '2',
    badge: '전국 인기 여행지 02',
    title: '동해 바다와 낭만이 있는 강릉',
    description: '푸른 해변을 따라 즐기는 향긋한 커피 한 잔의 여유',
    imageUrl: '/imgs/default_main_img.png',
  },
];

export default function MainBanner() {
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
            title: entry.fields.title || '제목 없음',
            badge: entry.fields.badge || '인기 여행지',
            description: entry.fields.description || '',
            imageUrl: entry.fields.image?.fields?.file?.url
              ? `https:${entry.fields.image.fields.file.url}`
              : '/imgs/default_main_img.png',
          }));
          setBanners(cmsItems);
        }
      } catch (err) {
        console.log('CMS 배너 로드 실패로 기본 배너를 표시합니다:', err);
      }
    }

    fetchBanners();
  }, []);

  const total = banners.length;

  const handlePrev = useCallback(() => {
    if (total === 0) return;
    setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  }, [total]);

  const handleNext = useCallback(() => {
    if (total === 0) return;
    setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  }, [total]);

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = setInterval(() => {
      handleNext();
    }, 5000);
    return () => clearInterval(timer);
  }, [handleNext, isPaused, total]);

  const currentBanner = banners[currentIndex] || DEFAULT_BANNERS[0];

  return (
    <div
      className={styles.bannerWrapper}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className={styles.bannerCard}
        style={{
          backgroundImage: `url(${currentBanner.imageUrl})`,
        }}
      >
        <div className={styles.bottomOverlayBar}>
          <div className={styles.textGroup}>
            <span className={styles.badge}>{currentBanner.badge}</span>
            <h2 className={styles.title}>{currentBanner.title}</h2>
            <p className={styles.description}>{currentBanner.description}</p>
          </div>

          <div className={styles.controlsGroup}>
            <span className={styles.pageIndicator}>
              <strong>{currentIndex + 1}</strong> / {total}
            </span>
            <div className={styles.buttons}>
              <button type="button" onClick={handlePrev} title="이전 배너">
                ‹
              </button>
              <button type="button" onClick={handleNext} title="다음 배너">
                ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
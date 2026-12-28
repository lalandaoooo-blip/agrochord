import { Link } from '@tanstack/react-router';
import { ArrowRight, Star } from 'lucide-react';
import { useEffect, useState } from 'react';

interface FeaturedWebSlide {
  readonly id: string;
  readonly badgeText: string;
  readonly title: string;
  readonly subtitle: string;
  readonly ctaLabel: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly isHubFeature?: boolean;
  readonly hubFeature?: string;
}

const FEATURED_SLIDES: readonly FeaturedWebSlide[] = [
  {
    id: 'slide-dairy-cattle',
    badgeText: 'Featured Asset',
    title: 'Premium Dairy Cattle',
    subtitle: 'High yield. Guaranteed value.',
    ctaLabel: 'Invest Now',
    imageSrc: '/images/featured-cattle.jpg',
    imageAlt: 'Healthy Agrochord cattle herd',
  },
  {
    id: 'slide-layer-hens',
    badgeText: 'Recurring Yield',
    title: 'Point-of-Lay Layer Hens',
    subtitle: 'Earn weekly egg returns.',
    ctaLabel: 'Invest Now',
    imageSrc: '/images/asset-layer-hens.jpg',
    imageAlt: 'Point-of-lay poultry hens on a managed farm',
  },
  {
    id: 'slide-tuesday-live',
    badgeText: 'Every Tuesday • 24h',
    title: 'Live Trading Day',
    subtitle: 'Trade livestock & crops live.',
    ctaLabel: 'Explore Event',
    imageSrc: '/images/asset-farmland.jpg',
    imageAlt: 'Lush green managed farmland',
    isHubFeature: true,
    hubFeature: 'tuesday-live',
  },
];

const AUTO_ADVANCE_MS = 4500;

export function FeaturedAssetCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const safeIndex = activeIndex % FEATURED_SLIDES.length;

  useEffect(() => {
    if (isHovered || FEATURED_SLIDES.length <= 1) {
      return;
    }
    const timerId = window.setTimeout(() => {
      setActiveIndex(
        (currentIndex) => (currentIndex + 1) % FEATURED_SLIDES.length,
      );
    }, AUTO_ADVANCE_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [safeIndex, isHovered]);

  return (
    <div
      className="featured-carousel-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="featured-slides-stack">
        {FEATURED_SLIDES.map((slide, slideIndex) => {
          const isActive = slideIndex === safeIndex;
          return (
            <div
              key={slide.id}
              className={`featured-slide-layer ${isActive ? 'featured-slide-layer-active' : ''}`}
              aria-hidden={!isActive}
            >
              <div className="featured-copy-col">
                <span className="featured-badge-pill">
                  <Star size={10} fill="currentColor" />
                  <span>{slide.badgeText}</span>
                </span>

                <div className="featured-text-group">
                  <h2 className="featured-title">{slide.title}</h2>
                  <p className="featured-subtitle">{slide.subtitle}</p>
                </div>

                {slide.isHubFeature && slide.hubFeature ? (
                  <Link
                    to="/hub/$feature"
                    params={{ feature: slide.hubFeature }}
                    className="featured-cta-btn"
                    tabIndex={isActive ? 0 : -1}
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowRight size={13} strokeWidth={2.5} />
                  </Link>
                ) : (
                  <Link
                    to="/markets"
                    className="featured-cta-btn"
                    tabIndex={isActive ? 0 : -1}
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowRight size={13} strokeWidth={2.5} />
                  </Link>
                )}
              </div>

              <div className="featured-image-frame">
                <img src={slide.imageSrc} alt={slide.imageAlt} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="featured-dots" role="tablist" aria-label="Featured assets">
        {FEATURED_SLIDES.map((slide, slideIndex) => {
          const isActive = slideIndex === safeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Show featured slide ${slideIndex + 1}`}
              onClick={() => setActiveIndex(slideIndex)}
              className={`featured-dot-btn ${isActive ? 'featured-dot-btn-active' : ''}`}
            />
          );
        })}
      </div>
    </div>
  );
}

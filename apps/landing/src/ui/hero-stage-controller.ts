interface HeroStageElements {
  videoElement: HTMLVideoElement;
  settledImageElement: HTMLImageElement;
  brandLockupElement: HTMLElement;
  heroContentElement: HTMLElement;
}

interface MediaAssetPair {
  videoSrc: string;
  settledImageSrc: string;
}

const PORTRAIT_MEDIA_QUERY = '(max-aspect-ratio: 6 / 5)';

const LANDSCAPE_MEDIA: MediaAssetPair = {
  videoSrc: '/media/goat-hero.mp4',
  settledImageSrc: '/media/goat-settled.png',
};

const PORTRAIT_MEDIA: MediaAssetPair = {
  videoSrc: '/media/goat-hero-mobile.mp4',
  settledImageSrc: '/media/goat-settled-mobile.png',
};

export class HeroStageController {
  private readonly videoElement: HTMLVideoElement;
  private readonly settledImageElement: HTMLImageElement;
  private readonly brandLockupElement: HTMLElement;
  private readonly heroContentElement: HTMLElement;
  private readonly portraitQuery: MediaQueryList;
  private hasSettled = false;

  public constructor(elements: HeroStageElements) {
    this.videoElement = elements.videoElement;
    this.settledImageElement = elements.settledImageElement;
    this.brandLockupElement = elements.brandLockupElement;
    this.heroContentElement = elements.heroContentElement;
    this.portraitQuery = window.matchMedia(PORTRAIT_MEDIA_QUERY);
  }

  public start(): void {
    const initialPair = this.getActiveMediaPair();
    this.settledImageElement.src = initialPair.settledImageSrc;

    this.portraitQuery.addEventListener('change', () => {
      this.handleViewportChange();
    });

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) {
      this.settleAndReveal();
      return;
    }

    this.videoElement.src = initialPair.videoSrc;
    this.videoElement.load();

    this.videoElement.addEventListener(
      'ended',
      () => {
        this.settleAndReveal();
      },
      { once: true },
    );

    this.videoElement.addEventListener(
      'error',
      () => {
        this.settleAndReveal();
      },
      { once: true },
    );

    const playPromise = this.videoElement.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        this.settleAndReveal();
      });
    }
  }

  private getActiveMediaPair(): MediaAssetPair {
    return this.portraitQuery.matches ? PORTRAIT_MEDIA : LANDSCAPE_MEDIA;
  }

  private handleViewportChange(): void {
    const nextPair = this.getActiveMediaPair();
    this.settledImageElement.src = nextPair.settledImageSrc;

    if (!this.hasSettled && this.videoElement.isConnected) {
      const currentTime = this.videoElement.currentTime;
      this.videoElement.src = nextPair.videoSrc;
      this.videoElement.load();
      this.videoElement.addEventListener(
        'loadedmetadata',
        () => {
          if (
            Number.isFinite(this.videoElement.duration) &&
            currentTime < this.videoElement.duration
          ) {
            this.videoElement.currentTime = currentTime;
          }
          const resumePromise = this.videoElement.play();
          if (resumePromise !== undefined) {
            resumePromise.catch(() => {
              this.settleAndReveal();
            });
          }
        },
        { once: true },
      );
    }
  }

  private settleAndReveal(): void {
    if (this.hasSettled) {
      return;
    }
    this.hasSettled = true;

    const completeSwap = (): void => {
      this.settledImageElement.dataset.active = 'true';
      window.requestAnimationFrame(() => {
        this.videoElement.pause();
        this.videoElement.remove();
        this.brandLockupElement.dataset.revealed = 'true';
        this.heroContentElement.dataset.revealed = 'true';
      });
    };

    if (
      this.settledImageElement.complete &&
      this.settledImageElement.naturalWidth > 0
    ) {
      completeSwap();
      return;
    }

    this.settledImageElement.addEventListener('load', completeSwap, {
      once: true,
    });
    this.settledImageElement.addEventListener('error', completeSwap, {
      once: true,
    });
  }
}

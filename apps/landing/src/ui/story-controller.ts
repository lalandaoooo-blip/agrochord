interface StorySlide {
  id: string;
  kicker: string;
  heading: string;
  body: string;
}

const STORY_SLIDES: readonly StorySlide[] = [
  {
    id: 'real-farms',
    kicker: 'Real Assets · Nigeria',
    heading: 'Real Farms. Real Livestock. Real Returns.',
    body: 'Own insured cattle, layer hens, and managed maize plots directly from your phone with clear cycles and real-time valuation.',
  },
  {
    id: 'land-crops',
    kicker: 'Plot & Harvest Mechanics',
    heading: 'Subscribe to Land. Cultivate Maize at Scale.',
    body: 'Reserve dedicated farmland capacity measured in Land Units, plant seasonal or tree crops, and diversify harvests across fertile belts.',
  },
  {
    id: 'transparent-pricing',
    kicker: '4-Hour Market Index',
    heading: 'Transparent Pricing Backed by Verified Data.',
    body: 'Every asset updates every 4 hours across AFEX, NCX, internal farm sales, and analyst benchmarks—with 5% crop and livestock protection.',
  },
  {
    id: 'coming-soon',
    kicker: 'Early Access Waitlist',
    heading: 'The Future of Agricultural Wealth Is Coming.',
    body: 'Join founding investors, farm operators, and commodity partners preparing for Agrochord Day One.',
  },
];

export class StoryController {
  private readonly overlayElement: HTMLElement;
  private readonly kickerElement: HTMLElement;
  private readonly headingElement: HTMLElement;
  private readonly bodyElement: HTMLElement;
  private readonly shouldAutoRotate: boolean;

  private activeIndex = 0;
  private isPaused = false;
  private cycleIntervalId: number | null = null;
  private swapTimerId: number | null = null;

  public constructor(elements: {
    overlayElement: HTMLElement;
    kickerElement: HTMLElement;
    headingElement: HTMLElement;
    bodyElement: HTMLElement;
  }) {
    this.overlayElement = elements.overlayElement;
    this.kickerElement = elements.kickerElement;
    this.headingElement = elements.headingElement;
    this.bodyElement = elements.bodyElement;

    this.shouldAutoRotate = !window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    this.applySlideContent(0);
    this.overlayElement.classList.add('is-visible');
  }

  public start(): void {
    if (!this.shouldAutoRotate) {
      return;
    }
    this.restartInterval();
  }

  public destroy(): void {
    this.clearTimers();
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
    if (paused) {
      this.overlayElement.classList.add('is-visible');
    }
  }

  private applySlideContent(slideIndex: number): void {
    const slide = STORY_SLIDES[slideIndex] ?? STORY_SLIDES[0];
    if (!slide) {
      return;
    }
    this.activeIndex = slideIndex;
    this.kickerElement.textContent = slide.kicker;
    this.headingElement.textContent = slide.heading;
    this.bodyElement.textContent = slide.body;
  }

  private transitionToSlide(nextIndex: number): void {
    if (this.swapTimerId !== null) {
      window.clearTimeout(this.swapTimerId);
    }

    this.overlayElement.classList.remove('is-visible');
    const swapDelayMs = this.shouldAutoRotate ? 650 : 0;

    this.swapTimerId = window.setTimeout(() => {
      this.applySlideContent(nextIndex);
      window.requestAnimationFrame(() => {
        this.overlayElement.classList.add('is-visible');
      });
    }, swapDelayMs);
  }

  private restartInterval(): void {
    this.clearTimers();
    this.cycleIntervalId = window.setInterval(() => {
      if (this.isPaused) {
        return;
      }
      const nextIndex = (this.activeIndex + 1) % STORY_SLIDES.length;
      this.transitionToSlide(nextIndex);
    }, 6200);
  }

  private clearTimers(): void {
    if (this.cycleIntervalId !== null) {
      window.clearInterval(this.cycleIntervalId);
      this.cycleIntervalId = null;
    }
    if (this.swapTimerId !== null) {
      window.clearTimeout(this.swapTimerId);
      this.swapTimerId = null;
    }
  }
}

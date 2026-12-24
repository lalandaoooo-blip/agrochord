interface AssetShowcaseItem {
  readonly id: string;
  readonly tagLabel: string;
  readonly metaLabel: string;
  readonly description: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
}

interface EditorialSectionsElements {
  readonly visualStage: HTMLElement;
  readonly captionTag: HTMLElement;
  readonly captionMeta: HTMLElement;
  readonly captionText: HTMLElement;
  readonly assetTriggers: readonly HTMLButtonElement[];
  readonly revealNodes: readonly HTMLElement[];
  readonly ruleNodes: readonly HTMLElement[];
  readonly sageBand: HTMLElement;
  readonly forestBand: HTMLElement;
  readonly closingBand: HTMLElement;
}

const ASSET_SHOWCASE_ITEMS: readonly AssetShowcaseItem[] = [
  {
    id: 'livestock',
    tagLabel: 'Livestock',
    metaLabel: '3 to 12 month cycles  •  Fully insured',
    description:
      'Own White Fulani cattle, sheep, goats, and poultry raised in managed paddocks with routine veterinary care and transparent market pricing.',
    imageSrc: '/showcase/livestock.jpg',
    imageAlt: 'Cattle herd grazing across a lush green Agrochord pasture',
  },
  {
    id: 'crops',
    tagLabel: 'Seasonal Crops',
    metaLabel: '3 to 6 month cycles  •  High market demand',
    description:
      'Cultivate high-yield golden maize and essential food crops across fertile managed plots, ready to sell into the market pool or direct Farm Shop.',
    imageSrc: '/showcase/crops.jpg',
    imageAlt: 'Healthy rows of golden maize growing in sunlit farmland',
  },
  {
    id: 'plantations',
    tagLabel: 'Plantations',
    metaLabel: 'Long-term assets  •  Recurring harvest yields',
    description:
      'Hold productive oil palm and fruit orchard trees engineered for compounding seasonal returns year after year without lifting a finger.',
    imageSrc: '/showcase/plantations.jpg',
    imageAlt: 'West African oil palm plantation in warm afternoon sunlight',
  },
  {
    id: 'farmland',
    tagLabel: 'Managed Farmland',
    metaLabel: 'Hands-free operations  •  Vet & agronomy teams',
    description:
      'Subscribe to fertile land units managed end-to-end by experienced local farm teams handling soil prep, irrigation, protection, and harvest.',
    imageSrc: '/showcase/farmland.jpg',
    imageAlt: 'Fertile managed farmland plots cared for by Agrochord farm teams',
  },
];

function clampRatio(value: number, minValue: number, maxValue: number): number {
  return Math.min(maxValue, Math.max(minValue, value));
}

export class EditorialSectionsController {
  private readonly elements: EditorialSectionsElements;
  private readonly visualPanels: HTMLElement[] = [];
  private readonly reducedMotionQuery: MediaQueryList;
  private readonly finePointerQuery: MediaQueryList;
  private activeIndex = 0;

  public constructor(elements: EditorialSectionsElements) {
    this.elements = elements;
    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  }

  public start(): void {
    this.mountVisualPanels();
    this.bindAssetTriggers();
    this.selectAsset(0);
    this.setupScrollReveals();

    if (!this.reducedMotionQuery.matches) {
      window.addEventListener('scroll', this.handleBandDepthScroll, { passive: true });
      this.handleBandDepthScroll();
    }
  }

  private mountVisualPanels(): void {
    this.elements.visualStage.innerHTML = '';
    ASSET_SHOWCASE_ITEMS.forEach((item, itemIndex) => {
      const panel = document.createElement('div');
      panel.className = 'asset-visual-panel';
      panel.dataset.assetPanel = item.id;
      panel.dataset.active = itemIndex === 0 ? 'true' : 'false';

      const imageElement = document.createElement('img');
      imageElement.src = item.imageSrc;
      imageElement.alt = item.imageAlt;
      imageElement.decoding = 'async';
      imageElement.loading = itemIndex === 0 ? 'eager' : 'lazy';
      panel.append(imageElement);

      this.elements.visualStage.append(panel);
      this.visualPanels.push(panel);
    });
  }

  private bindAssetTriggers(): void {
    this.elements.assetTriggers.forEach((triggerButton, triggerIndex) => {
      triggerButton.addEventListener('click', () => {
        this.selectAsset(triggerIndex);
      });

      triggerButton.addEventListener('mouseenter', () => {
        if (this.finePointerQuery.matches) {
          this.selectAsset(triggerIndex);
        }
      });

      triggerButton.addEventListener('keydown', (keyEvent) => {
        if (keyEvent.key === 'ArrowDown' || keyEvent.key === 'ArrowRight') {
          keyEvent.preventDefault();
          const nextIndex = (triggerIndex + 1) % this.elements.assetTriggers.length;
          this.selectAsset(nextIndex);
          this.elements.assetTriggers[nextIndex]?.focus();
        } else if (keyEvent.key === 'ArrowUp' || keyEvent.key === 'ArrowLeft') {
          keyEvent.preventDefault();
          const prevIndex =
            (triggerIndex - 1 + this.elements.assetTriggers.length) %
            this.elements.assetTriggers.length;
          this.selectAsset(prevIndex);
          this.elements.assetTriggers[prevIndex]?.focus();
        }
      });
    });
  }

  private selectAsset(nextIndex: number): void {
    const selectedItem = ASSET_SHOWCASE_ITEMS[nextIndex];
    if (!selectedItem) {
      return;
    }
    this.activeIndex = nextIndex;

    this.elements.assetTriggers.forEach((triggerButton, buttonIndex) => {
      const isSelected = buttonIndex === this.activeIndex;
      triggerButton.dataset.active = isSelected ? 'true' : 'false';
      triggerButton.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    });

    this.visualPanels.forEach((panel, panelIndex) => {
      panel.dataset.active = panelIndex === this.activeIndex ? 'true' : 'false';
    });

    this.elements.captionTag.textContent = selectedItem.tagLabel;
    this.elements.captionMeta.textContent = selectedItem.metaLabel;
    this.elements.captionText.textContent = selectedItem.description;
  }

  private setupScrollReveals(): void {
    const allTargets: readonly HTMLElement[] = [
      ...this.elements.revealNodes,
      ...this.elements.ruleNodes,
    ];

    if (this.reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
      allTargets.forEach((node) => {
        node.dataset.inView = 'true';
      });
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }
          const targetElement = entry.target as HTMLElement;
          targetElement.dataset.inView = 'true';
          revealObserver.unobserve(targetElement);
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -8% 0px',
      },
    );

    allTargets.forEach((node) => {
      revealObserver.observe(node);
    });
  }

  private readonly handleBandDepthScroll = (): void => {
    const viewportHeight = Math.max(window.innerHeight, 1);

    const forestRect = this.elements.forestBand.getBoundingClientRect();
    const forestOverlap = clampRatio(1 - forestRect.top / viewportHeight, 0, 1);
    const sageScale = 1 - forestOverlap * 0.022;
    this.elements.sageBand.style.transform = `scale(${sageScale.toFixed(4)})`;

    const closingRect = this.elements.closingBand.getBoundingClientRect();
    const closingOverlap = clampRatio(1 - closingRect.top / viewportHeight, 0, 1);
    const forestScale = 1 - closingOverlap * 0.022;
    this.elements.forestBand.style.transform = `scale(${forestScale.toFixed(4)})`;
  };
}

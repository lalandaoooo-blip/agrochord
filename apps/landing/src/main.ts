import './styles/main.css';
import { FarmAnimationController } from './scene/farm-animation-controller';
import { createFarmSceneSvgMarkup } from './scene/farm-scene-svg';
import { DemoDialogController } from './ui/demo-dialog';
import { EditorialSectionsController } from './ui/editorial-sections-controller';
import { WaitlistDialogController } from './ui/waitlist-dialog';

function getRequiredElement<TElement extends Element>(
  elementId: string,
): TElement {
  const foundElement = document.getElementById(elementId);
  if (!foundElement) {
    throw new Error(`Missing required element #${elementId}`);
  }
  return foundElement as unknown as TElement;
}

function bootstrapLandingPage(): void {
  const farmSvgMount = getRequiredElement<HTMLElement>('farm-svg-mount');
  const stickyViewport = getRequiredElement<HTMLElement>('farm-sticky-viewport');
  const curtainScrim = getRequiredElement<HTMLElement>('farm-curtain-scrim');
  const scrollExploreCue =
    getRequiredElement<HTMLButtonElement>('scroll-explore-cue');
  const curtainSection = getRequiredElement<HTMLElement>('curtain-section');
  const forestBand = getRequiredElement<HTMLElement>('how-it-works');
  const closingBand = getRequiredElement<HTMLElement>('early-access-band');

  farmSvgMount.innerHTML = createFarmSceneSvgMarkup();
  const farmSvgElement = getRequiredElement<SVGSVGElement>('agrochord-farm-svg');

  const farmAnimationController = new FarmAnimationController({
    svgElement: farmSvgElement,
    stickyViewport,
    curtainScrim,
    scrollExploreCue,
  });

  scrollExploreCue.addEventListener('click', () => {
    curtainSection.scrollIntoView({ behavior: 'smooth' });
  });

  const editorialController = new EditorialSectionsController({
    visualStage: getRequiredElement<HTMLElement>('asset-visual-stage'),
    captionTag: getRequiredElement<HTMLElement>('asset-caption-tag'),
    captionMeta: getRequiredElement<HTMLElement>('asset-caption-meta'),
    captionText: getRequiredElement<HTMLElement>('asset-caption-text'),
    assetTriggers: Array.from(
      document.querySelectorAll<HTMLButtonElement>('[data-asset-trigger]'),
    ),
    revealNodes: Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal]'),
    ),
    ruleNodes: Array.from(
      document.querySelectorAll<HTMLElement>('[data-rule-reveal]'),
    ),
    sageBand: curtainSection,
    forestBand,
    closingBand,
  });

  const waitlistDialog =
    getRequiredElement<HTMLDialogElement>('waitlist-dialog');
  const openWaitlistButton =
    getRequiredElement<HTMLButtonElement>('btn-open-waitlist');
  const topbarWaitlistButton = getRequiredElement<HTMLButtonElement>(
    'btn-topbar-waitlist',
  );
  const closingWaitlistButton = getRequiredElement<HTMLButtonElement>(
    'btn-closing-waitlist',
  );
  const closeDialogButton =
    getRequiredElement<HTMLButtonElement>('btn-close-dialog');
  const doneDialogButton =
    getRequiredElement<HTMLButtonElement>('btn-done-dialog');
  const waitlistForm = getRequiredElement<HTMLFormElement>('waitlist-form');
  const confirmationView = getRequiredElement<HTMLElement>(
    'waitlist-confirmation',
  );
  const confirmMessageElement =
    getRequiredElement<HTMLElement>('confirm-message');
  const backToFarmButton =
    getRequiredElement<HTMLButtonElement>('btn-back-to-farm');

  const waitlistController = new WaitlistDialogController({
    dialog: waitlistDialog,
    openButton: openWaitlistButton,
    closeButton: closeDialogButton,
    doneButton: doneDialogButton,
    form: waitlistForm,
    confirmationView,
    confirmMessageElement,
  });

  topbarWaitlistButton.addEventListener('click', () => {
    waitlistController.openDialog();
  });

  const demoDialog = getRequiredElement<HTMLDialogElement>('demo-dialog');
  const topbarDemoButton =
    getRequiredElement<HTMLButtonElement>('btn-topbar-demo');
  const closeDemoButton =
    getRequiredElement<HTMLButtonElement>('btn-close-demo');
  const demoVideo = getRequiredElement<HTMLVideoElement>('demo-video');

  new DemoDialogController({
    dialog: demoDialog,
    openButtons: [topbarDemoButton],
    closeButton: closeDemoButton,
    videoElement: demoVideo,
  });

  closingWaitlistButton.addEventListener('click', () => {
    waitlistController.openDialog();
  });

  backToFarmButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  farmAnimationController.start();
  editorialController.start();
}

bootstrapLandingPage();

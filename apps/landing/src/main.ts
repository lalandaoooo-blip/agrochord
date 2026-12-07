import './styles/main.css';
import { AGROCHORD_PALETTE } from '@agrochord/design-tokens';
import { FarmStageController } from './scene/farm-stage-controller';
import { StoryController } from './ui/story-controller';
import { WaitlistDialogController } from './ui/waitlist-dialog';

function applyDesignTokenCssVariables(): void {
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--agro-forest', AGROCHORD_PALETTE.forestGreen);
  rootStyle.setProperty('--agro-deep', AGROCHORD_PALETTE.deepGreen);
  rootStyle.setProperty('--agro-sage', AGROCHORD_PALETTE.sageBackground);
  rootStyle.setProperty('--agro-soft-sage', AGROCHORD_PALETTE.softSage);
  rootStyle.setProperty('--agro-gold', AGROCHORD_PALETTE.warmGold);
  rootStyle.setProperty('--agro-white', AGROCHORD_PALETTE.white);
  rootStyle.setProperty('--agro-primary-text', AGROCHORD_PALETTE.primaryText);
  rootStyle.setProperty(
    '--agro-secondary-text',
    AGROCHORD_PALETTE.secondaryText,
  );
  rootStyle.setProperty('--agro-border', AGROCHORD_PALETTE.border);
  rootStyle.setProperty('--agro-success', AGROCHORD_PALETTE.success);
  rootStyle.setProperty('--agro-error', AGROCHORD_PALETTE.error);
}

function getRequiredElement<TElement extends HTMLElement>(id: string): TElement {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing required element #${id}`);
  }
  return element as TElement;
}

function bootstrapLandingPage(): void {
  applyDesignTokenCssVariables();

  const stage = getRequiredElement<HTMLElement>('stage');
  const bgCanvas = getRequiredElement<HTMLCanvasElement>('bg-canvas');
  const fgCanvas = getRequiredElement<HTMLCanvasElement>('fg-canvas');
  const paradeLayer = getRequiredElement<HTMLElement>('parade-layer');
  const calloutElement = getRequiredElement<HTMLElement>('animal-callout');
  const calloutTitleElement = getRequiredElement<HTMLElement>(
    'animal-callout-title',
  );
  const calloutSubtitleElement = getRequiredElement<HTMLElement>(
    'animal-callout-subtitle',
  );

  const storyOverlay = getRequiredElement<HTMLElement>('story-overlay');
  const storyKicker = getRequiredElement<HTMLElement>('story-kicker');
  const storyHeading = getRequiredElement<HTMLElement>('story-heading');
  const storyBody = getRequiredElement<HTMLElement>('story-body');

  const waitlistDialog =
    getRequiredElement<HTMLDialogElement>('waitlist-dialog');
  const btnOpenWaitlist =
    getRequiredElement<HTMLButtonElement>('btn-open-waitlist');
  const btnCloseDialog =
    getRequiredElement<HTMLButtonElement>('btn-close-dialog');
  const btnDoneDialog =
    getRequiredElement<HTMLButtonElement>('btn-done-dialog');
  const waitlistForm = getRequiredElement<HTMLFormElement>('waitlist-form');
  const confirmationView = getRequiredElement<HTMLElement>(
    'waitlist-confirmation',
  );
  const confirmMessageElement =
    getRequiredElement<HTMLElement>('confirm-message');

  const storyController = new StoryController({
    overlayElement: storyOverlay,
    kickerElement: storyKicker,
    headingElement: storyHeading,
    bodyElement: storyBody,
  });

  const stageController = new FarmStageController(
    {
      stage,
      bgCanvas,
      fgCanvas,
      paradeLayer,
      calloutElement,
      calloutTitleElement,
      calloutSubtitleElement,
    },
    {
      onStateChange: ({ isPlaying }) => {
        storyController.setPaused(!isPlaying);
      },
    },
  );

  new WaitlistDialogController(
    {
      dialog: waitlistDialog,
      openButton: btnOpenWaitlist,
      closeButton: btnCloseDialog,
      doneButton: btnDoneDialog,
      form: waitlistForm,
      confirmationView,
      confirmMessageElement,
    },
    {
      onJoinSuccess: () => {
        stageController.triggerHarvestBurst();
      },
    },
  );

  stageController.start();
  storyController.start();
}

bootstrapLandingPage();

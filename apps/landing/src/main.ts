import './styles/main.css';
import { HeroStageController } from './ui/hero-stage-controller';
import { WaitlistDialogController } from './ui/waitlist-dialog';

function getRequiredElement<TElement extends HTMLElement>(
  id: string,
): TElement {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing required element #${id}`);
  }
  return element as TElement;
}

function bootstrapLandingPage(): void {
  const videoElement = getRequiredElement<HTMLVideoElement>('goat-hero-video');
  const settledImageElement =
    getRequiredElement<HTMLImageElement>('goat-settled-image');
  const brandLockupElement = getRequiredElement<HTMLElement>('brand-lockup');
  const heroContentElement = getRequiredElement<HTMLElement>('hero-content');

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

  const heroStageController = new HeroStageController({
    videoElement,
    settledImageElement,
    brandLockupElement,
    heroContentElement,
  });

  new WaitlistDialogController({
    dialog: waitlistDialog,
    openButton: btnOpenWaitlist,
    closeButton: btnCloseDialog,
    doneButton: btnDoneDialog,
    form: waitlistForm,
    confirmationView,
    confirmMessageElement,
  });

  heroStageController.start();
}

bootstrapLandingPage();

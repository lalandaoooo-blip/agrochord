import { closeTopLayerDialog } from './waitlist-dialog';

interface DemoDialogElements {
  dialog: HTMLDialogElement;
  openButtons: HTMLButtonElement[];
  closeButton: HTMLButtonElement;
  videoElement: HTMLVideoElement;
}

export class DemoDialogController {
  private readonly dialog: HTMLDialogElement;
  private readonly videoElement: HTMLVideoElement;

  public constructor(elements: DemoDialogElements) {
    this.dialog = elements.dialog;
    this.videoElement = elements.videoElement;

    for (const openButton of elements.openButtons) {
      openButton.addEventListener('click', () => {
        this.openDialog();
      });
    }

    elements.closeButton.addEventListener('click', () => {
      this.closeDialog();
    });

    this.dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.closeDialog();
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      this.dialog.addEventListener('click', (event) => {
        if (event.target !== this.dialog) {
          return;
        }
        const bounds = this.dialog.getBoundingClientRect();
        const isInsideBounds =
          bounds.top <= event.clientY &&
          event.clientY <= bounds.top + bounds.height &&
          bounds.left <= event.clientX &&
          event.clientX <= bounds.left + bounds.width;

        if (!isInsideBounds) {
          this.closeDialog();
        }
      });
    }

    this.dialog.addEventListener('close', () => {
      this.resetPlayback();
    });
  }

  public openDialog(): void {
    this.dialog.removeAttribute('data-closing');
    if (!this.dialog.open) {
      this.dialog.showModal();
    }
    this.videoElement.currentTime = 0;
    void this.videoElement.play().catch(() => undefined);
  }

  private closeDialog(): void {
    this.videoElement.pause();
    void closeTopLayerDialog(this.dialog);
  }

  private resetPlayback(): void {
    this.videoElement.pause();
    this.videoElement.currentTime = 0;
  }
}

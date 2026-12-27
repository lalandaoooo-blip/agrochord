type ValidatableControl =
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

interface FallbackDirtyRecord {
  hasInteracted: boolean;
  hasBlurred: boolean;
}

const WAITLIST_STORAGE_KEY = 'agrochord.waitlist.entries.v1';

let supportsDisplayTransitionCache: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (supportsDisplayTransitionCache !== undefined) {
    return supportsDisplayTransitionCache;
  }
  if (
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText =
    'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  window.getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransitionCache =
    window.getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransitionCache;
}

function supportsTopLayerExit(): boolean {
  return Boolean(
    window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay(),
  );
}

export async function closeTopLayerDialog(
  dialog: HTMLDialogElement,
): Promise<void> {
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((animation) => animation.finished)),
        new Promise<void>((resolve) => {
          window.setTimeout(resolve, 2000);
        }),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) {
      return;
    }
    dialog.removeAttribute('data-closing');
  }

  dialog.close();
}

function isValidatableControl(
  target: EventTarget | null,
): target is ValidatableControl {
  return (
    target instanceof HTMLElement &&
    target.matches('input, select, textarea')
  );
}

function linkFieldError(control: ValidatableControl, shown: boolean): void {
  const errorId = control.dataset.error;
  if (!errorId) {
    return;
  }
  const existingIds = (control.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter((token) => token && token !== errorId);
  if (shown) {
    existingIds.push(errorId);
  }
  if (existingIds.length > 0) {
    control.setAttribute('aria-describedby', existingIds.join(' '));
  } else {
    control.removeAttribute('aria-describedby');
  }
}

function setupValidationSync(form: HTMLFormElement): () => void {
  const supportsUserInvalid = window.CSS?.supports?.('selector(:user-invalid)');

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);

  let announceTimer: number | undefined;
  let announcedField: ValidatableControl | undefined;

  const flagged = new WeakSet<ValidatableControl>();
  const announced = new WeakSet<ValidatableControl>();
  const fallbackDirtyMap = new WeakMap<
    ValidatableControl,
    FallbackDirtyRecord
  >();

  const readSpokenText = (node: Node): string => {
    const cloned = node.cloneNode(true);
    if (cloned instanceof Element) {
      cloned
        .querySelectorAll('[aria-hidden="true"]')
        .forEach((hiddenEl) => hiddenEl.remove());
      cloned
        .querySelectorAll('[role="img"][aria-label]')
        .forEach((iconEl) =>
          iconEl.replaceWith(`${iconEl.getAttribute('aria-label') ?? ''}: `),
        );
    }
    return (cloned.textContent || '').replace(/\s+/g, ' ').trim();
  };

  const announceError = (control: ValidatableControl): void => {
    const errorId = control.dataset.error;
    if (!errorId) {
      return;
    }
    const errorElement = document.getElementById(errorId);
    if (!errorElement) {
      return;
    }
    const firstLabel = control.labels?.[0];
    const labelPrefix = firstLabel ? `${readSpokenText(firstLabel)}: ` : '';
    window.clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = control;
    announceTimer = window.setTimeout(() => {
      announcer.textContent = labelPrefix + readSpokenText(errorElement);
    }, 500);
  };

  const updateFallbackClasses = (control: ValidatableControl): void => {
    const isValid = control.validity.valid;
    control.classList.toggle('user-invalid-fallback', !isValid);
    control.classList.toggle('user-valid-fallback', isValid);
  };

  const syncControlAria = (
    control: ValidatableControl,
    announce = false,
  ): void => {
    const isInvalid = supportsUserInvalid
      ? control.matches(':user-invalid')
      : control.classList.contains('user-invalid-fallback');

    if (isInvalid) {
      if (announce && !announced.has(control)) {
        announceError(control);
        announced.add(control);
      }
      control.setAttribute('aria-invalid', 'true');
      linkFieldError(control, true);
      flagged.add(control);
    } else if (
      flagged.has(control) ||
      control.getAttribute('aria-invalid') !== 'true'
    ) {
      control.setAttribute('aria-invalid', 'false');
      linkFieldError(control, false);
      flagged.delete(control);
      announced.delete(control);
      if (announcedField === control) {
        window.clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  const resetAllControls = (): void => {
    Array.from(form.elements).forEach((control) => {
      if (!isValidatableControl(control)) {
        return;
      }
      fallbackDirtyMap.delete(control);
      control.classList.remove('user-invalid-fallback');
      control.classList.remove('user-valid-fallback');
      control.setAttribute('aria-invalid', 'false');
      linkFieldError(control, false);
      flagged.delete(control);
      announced.delete(control);
    });
    window.clearTimeout(announceTimer);
    announcer.textContent = '';
  };

  Array.from(form.elements).forEach((control) => {
    if (isValidatableControl(control)) {
      syncControlAria(control);
    }
  });

  form.addEventListener(
    'blur',
    (event) => {
      if (!isValidatableControl(event.target)) {
        return;
      }
      if (!supportsUserInvalid) {
        const record = fallbackDirtyMap.get(event.target) ?? {
          hasInteracted: false,
          hasBlurred: false,
        };
        record.hasBlurred = true;
        fallbackDirtyMap.set(event.target, record);
        if (record.hasInteracted) {
          updateFallbackClasses(event.target);
        }
      }
      syncControlAria(event.target, true);
    },
    true,
  );

  form.addEventListener('input', (event) => {
    if (!isValidatableControl(event.target)) {
      return;
    }
    if (!supportsUserInvalid) {
      const record = fallbackDirtyMap.get(event.target) ?? {
        hasInteracted: false,
        hasBlurred: false,
      };
      record.hasInteracted = true;
      fallbackDirtyMap.set(event.target, record);
      if (record.hasBlurred) {
        updateFallbackClasses(event.target);
      }
    }
    if (event.target.hasAttribute('aria-invalid')) {
      syncControlAria(event.target);
    }
  });

  form.addEventListener(
    'change',
    (event) => {
      if (!isValidatableControl(event.target)) {
        return;
      }
      if (!supportsUserInvalid) {
        const record = fallbackDirtyMap.get(event.target) ?? {
          hasInteracted: false,
          hasBlurred: false,
        };
        record.hasInteracted = true;
        fallbackDirtyMap.set(event.target, record);
        if (record.hasBlurred) {
          updateFallbackClasses(event.target);
        }
      }
      syncControlAria(event.target, true);
    },
    true,
  );

  form.addEventListener(
    'invalid',
    (event) => {
      if (!isValidatableControl(event.target)) {
        return;
      }
      if (!supportsUserInvalid) {
        fallbackDirtyMap.set(event.target, {
          hasInteracted: true,
          hasBlurred: true,
        });
        updateFallbackClasses(event.target);
      }
      announced.add(event.target);
      syncControlAria(event.target);
    },
    true,
  );

  form.addEventListener(
    'reset',
    () => {
      window.setTimeout(resetAllControls);
    },
    true,
  );

  return resetAllControls;
}

async function submitWaitlistPayload(payload: {
  fullName: string;
  email: string;
  interest: string;
  submittedAtIso: string;
}): Promise<void> {
  const endpoint = import.meta.env.VITE_WAITLIST_ENDPOINT;
  if (typeof endpoint === 'string' && endpoint.trim().length > 0) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(`Waitlist endpoint failed with ${response.status}`);
    }
    return;
  }

  try {
    const existingRaw = window.localStorage.getItem(WAITLIST_STORAGE_KEY);
    const parsed: unknown = existingRaw ? JSON.parse(existingRaw) : [];
    const entries = Array.isArray(parsed) ? parsed : [];
    entries.push(payload);
    window.localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    return;
  }
}

export class WaitlistDialogController {
  private readonly dialog: HTMLDialogElement;
  private readonly form: HTMLFormElement;
  private readonly confirmationView: HTMLElement;
  private readonly confirmMessageElement: HTMLElement;
  private readonly onJoinSuccess?: () => void;
  private readonly resetValidation: () => void;

  public constructor(
    elements: {
      dialog: HTMLDialogElement;
      openButton: HTMLButtonElement;
      closeButton: HTMLButtonElement;
      doneButton: HTMLButtonElement;
      form: HTMLFormElement;
      confirmationView: HTMLElement;
      confirmMessageElement: HTMLElement;
    },
    callbacks?: {
      onJoinSuccess?: () => void;
    },
  ) {
    this.dialog = elements.dialog;
    this.form = elements.form;
    this.confirmationView = elements.confirmationView;
    this.confirmMessageElement = elements.confirmMessageElement;
    this.onJoinSuccess = callbacks?.onJoinSuccess;

    this.resetValidation = setupValidationSync(this.form);

    elements.openButton.addEventListener('click', () => {
      this.openDialog();
    });

    elements.closeButton.addEventListener('click', () => {
      void closeTopLayerDialog(this.dialog);
    });

    elements.doneButton.addEventListener('click', () => {
      void closeTopLayerDialog(this.dialog);
    });

    this.dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      void closeTopLayerDialog(this.dialog);
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      this.dialog.addEventListener('click', (event) => {
        if (event.target !== this.dialog) {
          return;
        }
        const rect = this.dialog.getBoundingClientRect();
        const isInsideContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;

        if (!isInsideContent) {
          void closeTopLayerDialog(this.dialog);
        }
      });
    }

    this.dialog.addEventListener('close', () => {
      this.form.hidden = false;
      this.confirmationView.hidden = true;
    });

    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      void this.handleSubmit();
    });
  }

  public openDialog(): void {
    this.form.hidden = false;
    this.confirmationView.hidden = true;
    this.dialog.removeAttribute('data-closing');
    if (!this.dialog.open) {
      this.dialog.showModal();
    }
  }

  private async handleSubmit(): Promise<void> {
    const formData = new FormData(this.form);
    const fullName = String(formData.get('fullName') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const interest = String(formData.get('interest') ?? 'Livestock').trim();

    await submitWaitlistPayload({
      fullName,
      email,
      interest,
      submittedAtIso: new Date().toISOString(),
    });

    const firstName = fullName.split(/\s+/)[0] || fullName;
    this.confirmMessageElement.textContent = `Thanks, ${firstName}! We've reserved early access for ${email} under ${interest}.`;
    this.form.hidden = true;
    this.confirmationView.hidden = false;
    this.form.reset();
    this.resetValidation();
    this.onJoinSuccess?.();
  }
}

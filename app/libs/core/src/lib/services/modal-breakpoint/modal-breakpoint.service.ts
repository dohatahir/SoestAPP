import { inject, Injectable, signal } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import { IonModalWithSheet } from '../../models/ion-modal-with-sheet.model';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ModalBreakpointService {
  private modal: IonModalWithSheet | null = null;
  public isOpen = signal<boolean>(false);
  private readonly modalToggledSubject = new BehaviorSubject<void>(undefined);
  isModalToggled$ = this.modalToggledSubject.asObservable();

  private readonly modalCtrl: ModalController = inject(ModalController);
  private readonly modalCssSelector: string = 'map-modal';
  private readonly EPS = 1e-3;

  async ready(): Promise<IonModalWithSheet | null> {
    if (this.modal) return this.modal;

    const currentModal = await this.modalCtrl.getTop();
    if (currentModal?.classList?.contains?.(this.modalCssSelector)) {
      this.modal = currentModal as IonModalWithSheet;
      return this.modal;
    } else {
      console.warn('No modal found with the specified CSS selector');
      return null;
    }
  }

  async current(): Promise<number> {
    const modal = await this.ready();
    if (!modal) {
      throw new Error('Modal is not ready');
    }

    const currentBreakpoint = await modal.getCurrentBreakpoint();

    if (currentBreakpoint) return currentBreakpoint;
    throw new Error('Current breakpoint is not a number');
  }

  async tryCurrent(): Promise<number | null> {
    try {
      return await this.current();
    } catch {
      return null;
    }
  }

  async getBreakpoints(): Promise<number[]> {
    const currentModal: IonModalWithSheet | null = await this.ready();
    return currentModal?.breakpoints || [0.2, 0.5, 1];
  }

  async getMaxBreakpoint(): Promise<number> {
    const bps = await this.getBreakpoints();
    return Math.max(...bps);
  }

  async isAtMaxBreakpoint(): Promise<boolean> {
    const [cur, max] = await Promise.all([this.tryCurrent(), this.getMaxBreakpoint()]);
    if (cur == null) return false;
    return Math.abs(cur - max) <= this.EPS || cur > max - this.EPS;
  }

  async collapse(): Promise<void> {
    const breakpoints = await this.getBreakpoints();
    await this.set(breakpoints[1]);
  }

  async open(): Promise<void> {
    const breakpoints = await this.getBreakpoints();
    await this.set(Math.max(...breakpoints));
  }

  async close(): Promise<void> {
    const currentModal: IonModalWithSheet | null = await this.ready();
    if (currentModal) {
      currentModal.animated = false;
      await currentModal.dismiss().catch();
      this.modal = null;
    }
  }

  async toggle(): Promise<void> {
    if (this.isOpen()) {
      await this.collapse();
    } else {
      await this.open();
    }
  }

  private setIsOpen(breakPoint: number): void {
    if (breakPoint < 1) this.isOpen.set(false);
    else this.isOpen.set(true);
  }

  async set(breakPoint: number): Promise<void> {
    if (breakPoint === null) throw new Error('Breakpoint value is required');

    const currentModal: IonModalWithSheet | null = await this.ready();

    if (currentModal) {
      currentModal.animated = true;
      await currentModal.setCurrentBreakpoint(breakPoint);
    }

    this.setIsOpen(breakPoint);
  }

  setModalToggled(): void {
    this.modalToggledSubject.next();
  }
}

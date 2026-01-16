import { inject, Injectable, signal } from '@angular/core';
import { toDate } from 'date-fns-tz';
import { FUNFAIR_CONFIG } from '../funfair-tokens';

@Injectable({
  providedIn: 'root',
})
export class FunfairVisualStateService {
  private readonly funfairConfig = inject(FUNFAIR_CONFIG);

  private readonly showCountdown$ = signal<boolean>(true);
  private readonly targetTime: Date | null;

  private readonly timeZone = 'Europe/Berlin';

  constructor() {
    this.targetTime = this.getTargetTime();
  }

  get targetTimeSet(): boolean {
    return !!this.targetTime;
  }

  get showCountdown() {
    this.checkCountdownState();
    return this.showCountdown$();
  }

  get remainingTime(): number {
    const now = Date.now();
    if (this.targetTime) {
      const remainingTime = Math.floor((this.targetTime.getTime() - now) / 1000);
      return remainingTime;
    } else {
      return -1;
    }
  }

  private get countdownEnded() {
    return this.remainingTime <= 0;
  }

  private getTargetTime(): Date | null {
    const funFairStart = this.funfairConfig.targetTime;
    if (funFairStart) {
      return toDate(funFairStart, { timeZone: this.timeZone });
    } else {
      return null;
    }
  }

  private checkCountdownState() {
    if (this.countdownEnded || this.targetTime === null) {
      this.disableCountdown();
    }
  }

  private disableCountdown() {
    this.showCountdown$.set(false);
  }
}

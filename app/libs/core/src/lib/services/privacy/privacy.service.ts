import { inject, Injectable } from '@angular/core';
import { MatomoTracker } from 'ngx-matomo-client';

@Injectable()
export class PrivacyService {
  private readonly matomoTracker = inject(MatomoTracker, { optional: true });

  activateTracking(): void {
    if (this.matomoTracker) {
      this.matomoTracker.forgetUserOptOut();
    }
  }

  deactivateTracking(): void {
    if (this.matomoTracker) {
      this.matomoTracker.optUserOut();
    }
  }

  async isTrackingActive(): Promise<boolean> {
    if (this.matomoTracker) {
      return !(await this.matomoTracker.isUserOptedOut());
    }

    return false;
  }

  isMatomoAvailable(): boolean {
    return !!this.matomoTracker;
  }
}

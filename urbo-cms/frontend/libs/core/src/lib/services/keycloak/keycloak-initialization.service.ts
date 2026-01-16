import { effect, inject, Injectable } from '@angular/core';
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEventType } from 'keycloak-angular';
import { UserAccessService } from '../auth/user-access.service';
import { sendTelemetry } from '../../utils/telemetry.util';

@Injectable({ providedIn: 'root' })
export class KeycloakInitializationService {
  private readonly userAccessService = inject(UserAccessService);

  private readonly keycloakSignal = inject(KEYCLOAK_EVENT_SIGNAL);

  initialize() {
    effect(async () => {
      const keycloakEvent = this.keycloakSignal();
      await this.handleKeycloakEvent(keycloakEvent.type);
    });
  }

  private async handleKeycloakEvent(eventType: KeycloakEventType): Promise<void> {
    // #region agent log
    sendTelemetry({
      sessionId: 'debug-session',
      runId: 'run1',
      hypothesisId: 'A,B,C,D,E',
      location: 'keycloak-initialization.service.ts:18',
      message: 'Keycloak event received',
      data: { eventType },
      timestamp: Date.now(),
    });
    // #endregion
    switch (eventType) {
      case KeycloakEventType.AuthLogout:
        this.clearCache();
        break;
      case KeycloakEventType.AuthRefreshSuccess:
      case KeycloakEventType.Ready:
        await this.handleAuthSuccessOrReady();
        break;
    }
  }

  private clearCache(): void {
    this.userAccessService.clearCache();
  }

  private async handleAuthSuccessOrReady(): Promise<void> {
    this.clearCache();
    try {
      await this.userAccessService.initialize();
      // #region agent log
      sendTelemetry({
        sessionId: 'debug-session',
        runId: 'run1',
        hypothesisId: 'A',
        location: 'keycloak-initialization.service.ts:37',
        message: 'Auth success - user access initialized',
        data: {},
        timestamp: Date.now(),
      });
      // #endregion
    } catch (error) {
      console.error('Error initializing permissions after authentication:', error);
      // #region agent log
      sendTelemetry({
        sessionId: 'debug-session',
        runId: 'run1',
        hypothesisId: 'B,C,D,E',
        location: 'keycloak-initialization.service.ts:50',
        message: 'Auth initialization error',
        data: {
          errorType: error?.constructor?.name,
          errorMessage: error instanceof Error ? error.message : String(error),
        },
        timestamp: Date.now(),
      });
      // #endregion
    }
  }
}

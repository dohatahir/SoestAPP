import { inject, Injectable } from '@angular/core';
import Keycloak, { KeycloakProfile } from 'keycloak-js';

@Injectable()
export class KeycloakAuthService {
  private readonly keycloak: Keycloak = inject(Keycloak);

  async loadUserProfileUsername(): Promise<string> {
    try {
      const profile: KeycloakProfile = await this.keycloak.loadUserProfile();
      return profile.username ?? '';
    } catch {
      return '';
    }
  }

  logout(): Promise<void> {
    return this.keycloak.logout();
  }

  isAuthenticated(): boolean {
    return this.keycloak.authenticated;
  }
}

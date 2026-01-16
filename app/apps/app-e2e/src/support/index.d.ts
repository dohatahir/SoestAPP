import { PermissionState } from '@capacitor/core';

declare global {
  namespace Cypress {
    interface Chainable {
      checkBackButtonAbsent(): Chainable<void>;

      testBackNavigation(expectedUrl: string): Chainable<void>;

      getBySel(selector: string, ...args: any[]): Chainable<JQuery<HTMLElement>>;

      getBySelLike(selector: string, ...args: any[]): Chainable<JQuery<HTMLElement>>;

      mockCapacitorPermission(
        plugin: string,
        permissionState: PermissionState,
        isNative: boolean,
        platform: string,
      ): Chainable<Element>;
    }
  }
}

export {};

import { InjectionToken } from '@angular/core';

export interface HeaderLogoSrc {
  light: string | null;
  dark: string | null;
}

export const HEADER_LOGO_SRC = new InjectionToken<HeaderLogoSrc>('HEADER_LOGO_SRC', {
  factory: () => ({ light: null, dark: null }),
});

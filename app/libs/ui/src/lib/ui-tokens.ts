import { InjectionToken, Type } from '@angular/core';
import { CondensedHeaderLayoutComponent } from './components/condensed-header-layout/condensed-header-layout.component';

export const IOS_STORE_URL = new InjectionToken<string>('IOS_STORE_URL');
export const ANDROID_STORE_URL = new InjectionToken<string>('ANDROID_STORE_URL');
export const SIGNING_IMAGE_URL = new InjectionToken<string>('SIGNING_IMAGE_URL');

export const CONDENSED_HEADER_LAYOUT_COMPONENT = new InjectionToken<
  Type<CondensedHeaderLayoutComponent>
>('CONDENSED_HEADER_LAYOUT_COMPONENT', {
  factory: () => CondensedHeaderLayoutComponent,
});

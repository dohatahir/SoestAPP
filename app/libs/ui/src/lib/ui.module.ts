import { CommonModule, NgOptimizedImage } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { provideTranslocoScope, TranslocoModule } from '@jsverse/transloco';
import { register } from 'swiper/element/bundle';
import { DragScrollDirective } from './directives/drag-scroll/drag-scroll.directive';
import { ShowGeolocationRequestDirective } from './directives/geolocation/show-geolocation-request.directive';
import { LightboxDirective } from './directives/lightbox/lightbox.directive';
import { SafeExternalLinksDirective } from './directives/safe-external-links/safe-external-links.directive';
import { TintSvgDirective } from './directives/svg-tint/svg-tint.directive';
import { BaseContentFormatterPipe } from './pipes/content-formatting/base-content-formatter.pipe';
import { LocalizedFormatDatePipe } from './pipes/localized-date/localized-format-date.pipe';
import { LocalizedFormatDistanceTimePipePipe } from './pipes/localized-format-distance/localized-format-distance.pipe';
import { LocalizedWeekDayPipe } from './pipes/localized-week-day/localized-week-day.pipe';

const DIRECTIVES = [
  SafeExternalLinksDirective,
  LightboxDirective,
  ShowGeolocationRequestDirective,
  DragScrollDirective,
  TintSvgDirective,
];
const MODULES = [
  CommonModule,
  FormsModule,
  TranslocoModule,
  ReactiveFormsModule,
  NgOptimizedImage,
  RouterModule,
];

@NgModule({
  imports: [...MODULES, ...DIRECTIVES],
  exports: [...MODULES, ...DIRECTIVES],
  providers: [
    LocalizedWeekDayPipe,
    LocalizedFormatDistanceTimePipePipe,
    LocalizedFormatDatePipe,
    BaseContentFormatterPipe,
    provideTranslocoScope({
      scope: 'ui',
      loader: {
        en: () => import('./i18n/en.json'),
        de: () => import('./i18n/de.json'),
      },
    }),
  ],
})
export class UIModule {
  constructor() {
    register();
  }
}

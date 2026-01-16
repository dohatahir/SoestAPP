import { NgModule } from '@angular/core';
import { AppComponent } from './app.component';
import {
  CitizenServiceAdapter,
  FeatureCitizenServicesModule,
} from '@sw-code/urbo-cms-feature-citizen-services';
import { FeatureNewsModule, NewsAdapter } from '@sw-code/urbo-cms-feature-news';
import { EventAdapter, FeatureEventModule } from '@sw-code/urbo-cms-feature-events';
import { FeatureWasteModule, WasteAdapter } from '@sw-code/urbo-cms-feature-waste';
import {
  AppFeedbackAdapter,
  FeatureAppFeedbackModule,
} from '@sw-code/urbo-cms-feature-app-feedback';
import { FeaturePoisModule, PoiAdapter } from '@sw-code/urbo-cms-feature-pois';
import { AdminAdapter, FeatureAdminModule } from '@sw-code/urbo-cms-feature-admin';
import { AppRoutingModule } from './app-routing.module';
import { BrowserModule } from '@angular/platform-browser';
import { CoreAdapter, CoreModule, MAP_STYLE_URL, MAP_ZOOM } from '@sw-code/urbo-cms-core';
import { RouterModule } from '@angular/router';
import { AppDashboardComponent } from './dashboard/app-dashboard.component';
import { environment } from '../environments/environment';
import {
  Configuration as SearchApiConfiguration,
  SearchApiModule,
} from '@sw-code/urbo-cms-search-api';
import {
  Configuration as CoreApiConfiguration,
  CoreApiModule,
} from '@sw-code/urbo-cms-backend-api';
import {
  SteleApiModule,
  Configuration as SteleApiConfiguration,
} from '@sw-code/urbo-cms-stele-api';
import { AuthApiModule, Configuration as AuthApiConfiguration } from '@sw-code/urbo-cms-auth-api';
import {
  Configuration as QueueApiConfiguration,
  QueueApiModule,
} from '@sw-code/urbo-cms-queue-api';
import { DefaultCoreAdapter } from '@sw-code/urbo-cms-core-adapter';
import { DefaultAdminAdapter } from '@sw-code/urbo-cms-feature-admin-adapter';
import { DefaultAppFeedbackAdapter } from '@sw-code/urbo-cms-feature-appfeedback-adapter';
import { DefaultEventAdapter } from '@sw-code/urbo-cms-feature-events-adapter';
import { DefaultNewsAdapter } from '@sw-code/urbo-cms-feature-news-adapter';
import { DefaultWasteAdapter } from '@sw-code/urbo-cms-feature-waste-adapter';
import { DefaultPoiAdapter } from '@sw-code/urbo-cms-feature-pois-adapter';
import { DefaultCitizenServiceAdapter } from '@sw-code/urbo-cms-feature-citizen-services-adapter';
import { darkModeMediaQuery } from '../../dark-mode-config';
import { FeatureParkingModule, ParkingAdapter } from '@sw-code/urbo-cms-feature-parking';
import { DefaultParkingAdapter } from '@sw-code/urbo-cms-feature-parking-adapter';
import { FileApiConfiguration, FileApiModule } from '@sw-code/urbo-cms-file-api';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { CarouselModule } from 'primeng/carousel';
import {
  FeatureSteleModule,
  SteleAdapter,
  WIDGET_STELE_CONFIG,
} from '@sw-code/urbo-cms-feature-stele';
import { DefaultSteleAdapter } from '@sw-code/urbo-cms-feature-stele-adapter';
import {
  SteleSearchApiModule,
  Configuration as SteleSearchConfiguration,
} from '@sw-code/urbo-cms-stele-search-api';
import { NEWS_WIDGET_CONFIG } from '@sw-code/urbo-cms-feature-news-widget';
import { EVENTS_WIDGET_CONFIG } from '@sw-code/urbo-cms-feature-events-widget';
import { POIS_WIDGET_CONFIG } from '@sw-code/urbo-cms-feature-pois-widget';
import { WEATHER_WIDGET_CONFIG } from '@sw-code/urbo-cms-feature-weather-widget';
import { FeatureLegalModule, LegalAdapter } from '@sw-code/urbo-cms-feature-legal';
import { LegalApiConfiguration, LegalApiModule } from '@sw-code/urbo-cms-legal-api';
import { DefaultLegalAdapter } from '@sw-code/urbo-cms-feature-legal-adapter';
import { WEBSITE_WIDGET_CONFIG } from '@sw-code/urbo-cms-feature-website-widget';
import { WeatherApiConfiguration, WeatherApiModule } from '@sw-code/urbo-cms-weather-api';
import { OPNV_WIDGET_CONFIG } from '@sw-code/urbo-cms-feature-opnv-widget';
import { WASTE_WIDGET_CONFIG } from '@sw-code/urbo-cms-feature-waste-widget';
import { POSTER_WIDGET_CONFIG } from '@sw-code/urbo-cms-feature-poster-widget';
import { CONTACTS_WIDGET_CONFIG } from '@sw-code/urbo-cms-feature-contacts-widget';
import { ANNOUNCEMENTS_WIDGET_CONFIG } from '@sw-code/urbo-cms-feature-announcements-widget';

const FEATURE_MODULES = [
  FeatureCitizenServicesModule.forRoot(),
  FeatureNewsModule.forRoot(environment),
  FeatureEventModule.forRoot(),
  FeatureWasteModule.forRoot(),
  FeatureParkingModule.forRoot(),
  FeatureAppFeedbackModule.forRoot(),
  FeaturePoisModule.forRoot(environment),
  FeatureLegalModule.forRoot(),
  FeatureAdminModule.forRoot(),
  ...(!environment.production ? [FeatureSteleModule.forRoot(environment)] : []),
];

const CLIENT_MODULES = [
  CoreApiModule.forRoot(() => new CoreApiConfiguration({ basePath: environment.apiBaseUrl })),
  SearchApiModule.forRoot(
    () =>
      new SearchApiConfiguration({
        basePath: environment.searchApiBaseUrl,
        credentials: {
          BearerAuth: environment.searchApiKey,
        },
      }),
  ),
  LegalApiModule.forRoot(() => new LegalApiConfiguration({ basePath: environment.apiBaseUrl })),
  AuthApiModule.forRoot(() => new AuthApiConfiguration({ basePath: environment.apiBaseUrl })),
  QueueApiModule.forRoot(() => new QueueApiConfiguration({ basePath: environment.apiBaseUrl })),
  FileApiModule.forRoot(() => new FileApiConfiguration({ basePath: environment.apiBaseUrl })),
  SteleApiModule.forRoot(() => new SteleApiConfiguration({ basePath: environment.apiBaseUrl })),
  SteleSearchApiModule.forRoot(
    () =>
      new SteleSearchConfiguration({
        basePath: environment.searchApiBaseUrl,
        credentials: {
          BearerAuth: environment.searchApiKey,
        },
      }),
  ),
  WeatherApiModule.forRoot(() => new WeatherApiConfiguration({ basePath: environment.apiBaseUrl })),
];

const MODULES = [
  AppRoutingModule,
  BrowserModule,
  CoreModule.forRoot(environment),
  RouterModule,
  CarouselModule,
];

const ADAPTER_PROVIDERS = [
  { provide: CoreAdapter, useClass: DefaultCoreAdapter },
  { provide: AdminAdapter, useClass: DefaultAdminAdapter },
  { provide: AppFeedbackAdapter, useClass: DefaultAppFeedbackAdapter },
  { provide: CitizenServiceAdapter, useClass: DefaultCitizenServiceAdapter },
  { provide: EventAdapter, useClass: DefaultEventAdapter },
  { provide: NewsAdapter, useClass: DefaultNewsAdapter },
  { provide: WasteAdapter, useClass: DefaultWasteAdapter },
  { provide: PoiAdapter, useClass: DefaultPoiAdapter },
  { provide: ParkingAdapter, useClass: DefaultParkingAdapter },
  { provide: SteleAdapter, useClass: DefaultSteleAdapter },
  { provide: LegalAdapter, useClass: DefaultLegalAdapter },
];

@NgModule({
  declarations: [AppComponent, AppDashboardComponent],
  imports: [...MODULES, ...FEATURE_MODULES, ...CLIENT_MODULES],
  bootstrap: [AppComponent],
  exports: [BrowserModule],
  providers: [
    { provide: WIDGET_STELE_CONFIG, useValue: NEWS_WIDGET_CONFIG, multi: true },
    { provide: WIDGET_STELE_CONFIG, useValue: EVENTS_WIDGET_CONFIG, multi: true },
    { provide: WIDGET_STELE_CONFIG, useValue: POIS_WIDGET_CONFIG, multi: true },
    { provide: WIDGET_STELE_CONFIG, useValue: WEATHER_WIDGET_CONFIG, multi: true },
    { provide: WIDGET_STELE_CONFIG, useValue: WEBSITE_WIDGET_CONFIG, multi: true },
    { provide: WIDGET_STELE_CONFIG, useValue: OPNV_WIDGET_CONFIG, multi: true },
    { provide: WIDGET_STELE_CONFIG, useValue: WASTE_WIDGET_CONFIG, multi: true },
    { provide: WIDGET_STELE_CONFIG, useValue: POSTER_WIDGET_CONFIG, multi: true },
    { provide: WIDGET_STELE_CONFIG, useValue: CONTACTS_WIDGET_CONFIG, multi: true },
    { provide: WIDGET_STELE_CONFIG, useValue: ANNOUNCEMENTS_WIDGET_CONFIG, multi: true },
    provideAnimationsAsync(),
    providePrimeNG({
      theme: { preset: Aura, options: { darkModeSelector: '.app-dark' } },
    }),
    ...ADAPTER_PROVIDERS,
    {
      provide: MAP_STYLE_URL,
      useFactory: () =>
        darkModeMediaQuery.matches ? environment.map.styleUrlDark : environment.map.styleUrlLight,
    },
    {
      provide: MAP_ZOOM,
      useValue: environment.map.zoom,
    },
  ],
})
export class AppModule {}

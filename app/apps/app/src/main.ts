import { enableProdMode, ErrorHandler, importProvidersFrom, isDevMode } from '@angular/core';
import { bootstrapApplication, BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { DarkMode, IsDarkModeResult } from '@aparajita/capacitor-dark-mode';
import { Capacitor } from '@capacitor/core';
import { IonicRouteStrategy, IonNav, provideIonicAngular } from '@ionic/angular/standalone';
import { Configuration as CoreApiConfiguration, CoreApiModule } from '@sw-code/urbo-backend-api';
import {
  CoreAdapter,
  CoreModule,
  CoreModuleConfig,
  detectTheme,
  MAP_STYLE_URL,
  ModuleCategory,
  selectByTheme,
} from '@sw-code/urbo-core';
import { DefaultCoreAdapter } from '@sw-code/urbo-core-adapter';
import { AppFeedbackAdapter, FeatureAppFeedbackModule } from '@sw-code/urbo-feature-app-feedback';
import { DefaultFeedbackAdapter } from '@sw-code/urbo-feature-app-feedback-adapter';
import {
  CitizenParticipationModule,
  DEFECT_IDEAS_REPORT_URL,
  URBAN_DEVELOPMENT_URL,
} from '@sw-code/urbo-feature-citizen-participation';
import {
  CitizenServiceAdapter,
  FeatureCitizenServicesModule,
} from '@sw-code/urbo-feature-citizen-services';
import { DefaultCitizenServiceAdapter } from '@sw-code/urbo-feature-citizen-services-adapter';
import { EventAdapter, FeatureEventsModule } from '@sw-code/urbo-feature-events';
import { DefaultEventAdapter } from '@sw-code/urbo-feature-events-adapter';
import { FUNFAIR_MODULE_INFO } from '@sw-code/urbo-feature-funfair';
import { FeatureHelpModule } from '@sw-code/urbo-feature-help';
import {
  AccessibilityStatementAdapter,
  FeatureLegalModule,
  LegalNoticeAdapter,
  PrivacyPolicyAdapter,
} from '@sw-code/urbo-feature-legal';
import { FeatureNewsModule, NewsAdapter } from '@sw-code/urbo-feature-news';
import { DefaultNewsAdapter } from '@sw-code/urbo-feature-news-adapter';
import { FeatureOnboardingModule } from '@sw-code/urbo-feature-onboarding';
import { FeatureParkingModule, ParkingAdapter } from '@sw-code/urbo-feature-parking';
import { DefaultParkingAdapter } from '@sw-code/urbo-feature-parking-adapter';
import { FeatureWasteModule, WasteAdapter } from '@sw-code/urbo-feature-waste';
import { DefaultWasteAdapter } from '@sw-code/urbo-feature-waste-adapter';
import { FileApiConfiguration, FileApiModule } from '@sw-code/urbo-file-api';
import { Configuration as SearchApiConfiguration, SearchApiModule } from '@sw-code/urbo-search-api';
import {
  ANDROID_STORE_URL,
  IOS_STORE_URL,
  SIGNING_IMAGE_URL,
  viewTransitionAnimationStrategy,
} from '@sw-code/urbo-ui';
import { MatomoModule } from 'ngx-matomo-client';
import { AppRoutingModule } from './app/app-routing.module';
import { APP_CONFIG, APP_CONFIG_TOKEN } from './app/app-tokens';
import { AppComponent } from './app/app.component';
import { EsgBannerComponent } from './app/components/esg/esg-banner/esg-banner.component';
import { EsgInfoCardComponent } from './app/components/esg/esg-info-card/esg-info-card.component';
import { GlobalErrorHandlerService } from './app/global-error-handler.service';
import { CategoryFilterComponent } from './app/pages/map/components/category-filter/category-filter.component';
import { PoiCardComponent } from './app/pages/map/components/poi-card/poi-card.component';
import { environment } from './environments/environment';
import { provideTranslocoScope } from '@jsverse/transloco';
import {
  DefaultAccessibilityStatementAdapter,
  DefaultLegalNoticeAdapter,
  DefaultPrivacyPolicyAdapter,
} from '@sw-code/urbo-feature-legal-adapter';
import { LegalApiConfiguration, LegalApiModule } from '@sw-code/urbo-legal-api';

if (environment.production) {
  enableProdMode();
}

const IS_NATIVE = Capacitor.getPlatform() !== 'web';

const FEATURE_MODULES = [
  FeatureNewsModule.forRoot(),
  FeatureEventsModule.forRoot(),
  FeatureWasteModule.forRoot({
    infoCardComponent: EsgInfoCardComponent,
    bannerComponent: EsgBannerComponent,
    individualAgreement: {
      enabled: true,
      companyName: 'ESG Soest',
    },
  }),
  FeatureCitizenServicesModule.forRoot(),
  FeatureParkingModule.forRoot({
    initialMapModalComponent: CategoryFilterComponent,
  }),
  CitizenParticipationModule.forRoot(),
  FeatureHelpModule.forRoot(environment.featureHelp),
  FeatureAppFeedbackModule.forRoot(),
  FeatureLegalModule.forRoot(),
  FeatureOnboardingModule.forRoot(),
];

const FEATURE_PROVIDERS = [
  {
    provide: FUNFAIR_MODULE_INFO,
    useValue: {
      id: 'christmasmarket',
      name: 'feature_funfair.module_name',
      category: ModuleCategory.recent,
      icon: 'park',
      baseRoutingPath: 'christmasmarket',
      defaultVisibility: true,
      settingsPageAvailable: false,
      isAboutAppItself: false,
      relevancy: 0.2,
      forYouRelevant: true,
      showInCategoriesPage: true,
      orderInCategory: 3,
    },
  },
  provideTranslocoScope({
    scope: 'feature-funfair',
    alias: 'feature_funfair',
    loader: {
      en: () => import('./assets/feature-funfair/i18n/en.json'),
      de: () => import('./assets/feature-funfair/i18n/de.json'),
    },
  }),
];

const coreConfig: CoreModuleConfig = {
  ...environment,
  translocoLanguages: ['de', 'en'],
  translocoDefaultLanguage: 'de',
  poiCardComponent: PoiCardComponent,
  poiForYouComponent: PoiCardComponent,
};

const ADAPTER_PROVIDERS = [
  { provide: CoreAdapter, useClass: DefaultCoreAdapter },
  { provide: AppFeedbackAdapter, useClass: DefaultFeedbackAdapter },
  { provide: CitizenServiceAdapter, useClass: DefaultCitizenServiceAdapter },
  { provide: EventAdapter, useClass: DefaultEventAdapter },
  { provide: NewsAdapter, useClass: DefaultNewsAdapter },
  { provide: WasteAdapter, useClass: DefaultWasteAdapter },
  { provide: ParkingAdapter, useClass: DefaultParkingAdapter },
  { provide: LegalNoticeAdapter, useClass: DefaultLegalNoticeAdapter },
  { provide: PrivacyPolicyAdapter, useClass: DefaultPrivacyPolicyAdapter },
  { provide: AccessibilityStatementAdapter, useClass: DefaultAccessibilityStatementAdapter },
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
  FileApiModule.forRoot(() => new FileApiConfiguration({ basePath: environment.apiBaseUrl })),
  LegalApiModule.forRoot(() => new LegalApiConfiguration({ basePath: environment.apiBaseUrl })),
];

const CLIENT_CONFIGURATION = [
  {
    provide: CoreApiConfiguration,
    useFactory: () => new CoreApiConfiguration({ basePath: environment.apiBaseUrl }),
  },
  {
    provide: SearchApiConfiguration,
    useFactory: () =>
      new SearchApiConfiguration({
        basePath: environment.searchApiBaseUrl,
        credentials: {
          BearerAuth: environment.searchApiKey,
        },
      }),
  },
];

void bootstrapApplication(AppComponent, {
  providers: [
    provideIonicAngular({
      mode: 'ios',
      rippleEffect: false,
      swipeBackEnabled: false,
      animated: true,
      navAnimation: viewTransitionAnimationStrategy,
    }),
    importProvidersFrom(
      BrowserModule,
      AppRoutingModule,
      CoreModule.forRoot(coreConfig),
      ...CLIENT_MODULES,
      MatomoModule.forRoot({
        disabled: !environment.production,
        trackerUrl: environment.matomo.url,
        siteId: environment.matomo.siteId,
        enableJSErrorTracking: environment.matomo.jsErrorTrackingEnabled,
        requireConsent: 'none',
      }),
      ...FEATURE_MODULES,
    ),
    ...ADAPTER_PROVIDERS,
    ...CLIENT_CONFIGURATION,
    ...FEATURE_PROVIDERS,
    { provide: ErrorHandler, useClass: GlobalErrorHandlerService },
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: APP_CONFIG_TOKEN, useValue: APP_CONFIG },
    {
      provide: URBAN_DEVELOPMENT_URL,
      useValue:
        environment.links.module.featureCitizenParticipation.urbanDevelopmentUrl ||
        console.warn('URBAN_DEVELOPMENT_URL is not set'),
    },
    {
      provide: DEFECT_IDEAS_REPORT_URL,
      useValue:
        environment.links.module.featureCitizenParticipation.defectIdeasReportUrl ||
        console.warn('DEFECT_IDEAS_REPORT_URL is not set'),
    },
    {
      provide: ANDROID_STORE_URL,
      useValue:
        environment.links.general.androidStoreUrl || console.warn('ANDROID_STORE_URL is not set'),
    },
    {
      provide: IOS_STORE_URL,
      useValue: environment.links.general.iosStoreUrl || console.warn('IOS_STORE_URL is not set'),
    },
    {
      provide: MAP_STYLE_URL,
      useFactory: () =>
        selectByTheme(detectTheme(), {
          light: environment.map.styleUrlLight,
          dark: environment.map.styleUrlDark,
        }),
    },
    {
      provide: SIGNING_IMAGE_URL,
      useFactory: () =>
        selectByTheme(detectTheme(), {
          light: environment.lightmodeSigningImage,
          dark: environment.darkmodeSigningImage,
        }),
    },
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode() && !IS_NATIVE,
      registrationStrategy: 'registerWhenStable:30000',
    }),
    IonNav,
  ],
});

// This needs to stay here, otherwise the app does not start anymore. The app will fail with:
// "Uncaught Error: Invalid provider for the NgModule '[object Object]' - only instances of Provider and Type are allowed, got: [?undefined?, ..., ..., ..., ..., ...]"
// TODO: If anyone has an idea how to remove this without braking the app, please let me know.
try {
  if (Capacitor.getPlatform() === 'android') {
    void DarkMode.isDarkMode().then(async (result: IsDarkModeResult) => {
      console.debug('Dark mode status:', result);
    });
  }
} catch (err: unknown) {
  console.error('Could not set status bar style for Android', err);
}
// End of this needs to stay here

import {
  Inject,
  ModuleWithProviders,
  NgModule,
  inject,
  provideAppInitializer,
} from '@angular/core';
import { provideTranslocoScope } from '@jsverse/transloco';
import {
  FeatureModule,
  ModuleCategory,
  ModuleInfo,
  ModuleRegistryService,
} from '@sw-code/urbo-core';
import { ONBOARDING_MODULE_INFO } from './onboarding-constants';
import { finishedOnboardingGuard } from './guards/finished-onboarding.guard';
import { hasNotFinishedOnboardingGuard } from './guards/has-not-finished-onboarding.guard';

const PROVIDERS = [
  provideTranslocoScope({
    scope: 'feature-onboarding',
    alias: 'feature_onboarding',
    loader: {
      en: () => import('./i18n/en.json'),
      de: () => import('./i18n/de.json'),
    },
  }),
];

const moduleId = 'onboarding';

@NgModule({
  providers: [
    ...PROVIDERS,
    {
      provide: ONBOARDING_MODULE_INFO,
      useValue: {
        id: moduleId,
        name: 'feature_onboarding.module_name',
        category: ModuleCategory.main,
        icon: 'school',
        baseRoutingPath: moduleId,
        defaultVisibility: true,
        settingsPageAvailable: false,
        isAboutAppItself: true,
        relevancy: 0,
        forYouRelevant: false,
        showInCategoriesPage: false,
      },
    },
  ],
})
export class FeatureOnboardingModule {
  readonly featureModule: FeatureModule<never>;

  constructor(@Inject(ONBOARDING_MODULE_INFO) private readonly onboardingModuleInfo: ModuleInfo) {
    this.featureModule = {
      info: this.onboardingModuleInfo,
      featureRoutes: [],
      coreRoutes: [
        {
          path: 'onboarding',
          loadComponent: () =>
            import('./pages/onboarding-page/onboarding-page.component').then(
              (m) => m.OnboardingPageComponent,
            ),
          canActivate: [finishedOnboardingGuard],
        },
        {
          path: 'for-you/settings/onboarding',
          loadComponent: () =>
            import('./pages/onboarding-page/onboarding-page.component').then(
              (m) => m.OnboardingPageComponent,
            ),
        },
      ],
      coreGuards: [hasNotFinishedOnboardingGuard],
    };
  }

  static forRoot(): ModuleWithProviders<FeatureOnboardingModule> {
    return {
      ngModule: FeatureOnboardingModule,
      providers: [
        provideAppInitializer(() => {
          const initializerFn = (
            (registry: ModuleRegistryService, module: FeatureOnboardingModule) => () =>
              registry.registerFeature(module.featureModule)
          )(inject(ModuleRegistryService), inject(FeatureOnboardingModule));
          return initializerFn();
        }),
      ],
    };
  }
}

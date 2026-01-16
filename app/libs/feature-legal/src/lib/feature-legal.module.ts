import {
  Inject,
  inject,
  InjectionToken,
  ModuleWithProviders,
  NgModule,
  provideAppInitializer,
} from '@angular/core';
import { from, of } from 'rxjs';
import { UIModule } from '@sw-code/urbo-ui';
import { provideTranslocoScope } from '@jsverse/transloco';
import {
  FeatureModule,
  ModuleCategory,
  ModuleInfo,
  ModuleRegistryService,
} from '@sw-code/urbo-core';

const MODULES = [UIModule];
const PROVIDERS = [
  provideTranslocoScope({
    scope: 'feature-legal-notice',
    alias: 'feature_legal_notice',
    loader: {
      en: () => import('./i18n/legal-notice/en.json'),
      de: () => import('./i18n/legal-notice/de.json'),
    },
  }),
  provideTranslocoScope({
    scope: 'feature-privacy-policy',
    alias: 'feature_privacy_policy',
    loader: {
      en: () => import('./i18n/privacy-policy/en.json'),
      de: () => import('./i18n/privacy-policy/de.json'),
    },
  }),
  provideTranslocoScope({
    scope: 'feature-accessibility-statement',
    alias: 'feature_accessibility_statement',
    loader: {
      en: () => import('./i18n/accessibility-statement/en.json'),
      de: () => import('./i18n/accessibility-statement/de.json'),
    },
  }),
];
export const LEGAL_NOTICE_MODULE_INFO = new InjectionToken<ModuleInfo>(
  'LegalNoticeModuleInfoHolderToken',
);
export const PRIVACY_POLICY_MODULE_INFO = new InjectionToken<ModuleInfo>(
  'PrivacyPolicyModuleInfoHolderToken',
);
export const ACCESSIBILITY_STATEMENT_MODULE_INFO = new InjectionToken<ModuleInfo>(
  'AccessibilityStatementModuleInfoHolderToken',
);

@NgModule({
  imports: [...MODULES],
  exports: [...MODULES],
  providers: [
    ...PROVIDERS,
    {
      provide: LEGAL_NOTICE_MODULE_INFO,
      useValue: {
        id: 'legal-notice',
        name: 'feature_legal_notice.module_name',
        category: ModuleCategory.legal,
        icon: 'assured_workload',
        baseRoutingPath: 'legal-notice',
        defaultVisibility: true,
        settingsPageAvailable: false,
        isAboutAppItself: true,
        relevancy: 0,
        forYouRelevant: false,
        showInCategoriesPage: true,
      },
    },
    {
      provide: PRIVACY_POLICY_MODULE_INFO,
      useValue: {
        id: 'privacy-policy',
        name: 'feature_privacy_policy.module_name',
        category: ModuleCategory.legal,
        icon: 'policy',
        baseRoutingPath: 'privacy-policy',
        defaultVisibility: true,
        settingsPageAvailable: false,
        isAboutAppItself: true,
        relevancy: 0,
        forYouRelevant: false,
        showInCategoriesPage: true,
      },
    },
    {
      provide: ACCESSIBILITY_STATEMENT_MODULE_INFO,
      useValue: {
        id: 'accessibility-statement',
        name: 'feature_accessibility_statement.module_name',
        category: ModuleCategory.legal,
        icon: 'accessibility_new',
        baseRoutingPath: 'accessibility-statement',
        defaultVisibility: true,
        settingsPageAvailable: false,
        isAboutAppItself: true,
        relevancy: 0,
        forYouRelevant: false,
        showInCategoriesPage: true,
      },
    },
  ],
})
export class FeatureLegalModule {
  readonly legalNoticeFeatureModule: FeatureModule<null>;
  readonly privacyPolicyFeatureModule: FeatureModule<null>;
  readonly accessibilityStatementFeatureModule: FeatureModule<null>;

  constructor(
    @Inject(LEGAL_NOTICE_MODULE_INFO) private readonly legalNoticeModuleInfo: ModuleInfo,
    @Inject(PRIVACY_POLICY_MODULE_INFO) private readonly privacyPolicyModuleInfo: ModuleInfo,
    @Inject(ACCESSIBILITY_STATEMENT_MODULE_INFO)
    private readonly accessibilityStatementModuleInfo: ModuleInfo,
  ) {
    this.legalNoticeFeatureModule = {
      initializeDefaultSettings: () => {
        //EMPTY
      },
      feedables: () => of({ items: [], totalRecords: 0 }),
      feedablesUnfiltered: () => from([]),
      info: this.legalNoticeModuleInfo,
      featureRoutes: [
        {
          path: `for-you/settings/${legalNoticeModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/legal-notice/legal-notice-page.component').then(
              (m) => m.LegalNoticePageComponent,
            ),
          title: 'feature_legal_notice.dashboard.main_headings',
        },
        {
          path: `settings/${legalNoticeModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/legal-notice/legal-notice-page.component').then(
              (m) => m.LegalNoticePageComponent,
            ),
          title: 'feature_legal_notice.dashboard.main_headings',
        },
        {
          path: `categories/${legalNoticeModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/legal-notice/legal-notice-page.component').then(
              (m) => m.LegalNoticePageComponent,
            ),
          title: 'feature_legal_notice.dashboard.main_headings',
        },
      ],
    };
    this.privacyPolicyFeatureModule = {
      initializeDefaultSettings: () => {
        //EMPTY
      },
      feedables: () => of({ items: [], totalRecords: 0 }),
      feedablesUnfiltered: () => from([]),
      info: this.privacyPolicyModuleInfo,
      featureRoutes: [
        {
          path: `for-you/settings/${privacyPolicyModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/privacy-policy/privacy-policy-page.component').then(
              (m) => m.PrivacyPolicyPageComponent,
            ),
          title: 'feature_privacy_policy.dashboard.main_headings',
        },
        {
          path: `settings/${privacyPolicyModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/privacy-policy/privacy-policy-page.component').then(
              (m) => m.PrivacyPolicyPageComponent,
            ),
          title: 'feature_privacy_policy.dashboard.main_headings',
        },
        {
          path: `categories/${privacyPolicyModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/privacy-policy/privacy-policy-page.component').then(
              (m) => m.PrivacyPolicyPageComponent,
            ),
          title: 'feature_privacy_policy.dashboard.main_headings',
        },
      ],
    };
    this.accessibilityStatementFeatureModule = {
      initializeDefaultSettings: () => {
        //EMPTY
      },
      feedables: () => of({ items: [], totalRecords: 0 }),
      feedablesUnfiltered: () => from([]),
      info: this.accessibilityStatementModuleInfo,
      featureRoutes: [
        {
          path: `for-you/settings/${accessibilityStatementModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/accessibility-statement/accessibility-statement-page.component').then(
              (m) => m.AccessibilityStatementPageComponent,
            ),
          title: 'feature_accessibility_statement.dashboard.main_headings',
        },
        {
          path: `settings/${accessibilityStatementModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/accessibility-statement/accessibility-statement-page.component').then(
              (m) => m.AccessibilityStatementPageComponent,
            ),
          title: 'feature_accessibility_statement.dashboard.main_headings',
        },
        {
          path: `categories/${accessibilityStatementModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/accessibility-statement/accessibility-statement-page.component').then(
              (m) => m.AccessibilityStatementPageComponent,
            ),
          title: 'feature_accessibility_statement.dashboard.main_headings',
        },
      ],
    };
  }

  static forRoot(): ModuleWithProviders<FeatureLegalModule> {
    return {
      ngModule: FeatureLegalModule,
      providers: [
        provideAppInitializer(() => {
          const initializerFn = (
            (registry: ModuleRegistryService, module: FeatureLegalModule) => async () => {
              await registry.registerFeature(module.legalNoticeFeatureModule);
              await registry.registerFeature(module.privacyPolicyFeatureModule);
              await registry.registerFeature(module.accessibilityStatementFeatureModule);
            }
          )(inject(ModuleRegistryService), inject(FeatureLegalModule));
          return initializerFn();
        }),
      ],
    };
  }
}

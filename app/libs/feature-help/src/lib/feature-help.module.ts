import {
  Inject,
  InjectionToken,
  ModuleWithProviders,
  NgModule,
  inject,
  provideAppInitializer,
} from '@angular/core';
import { UIModule } from '@sw-code/urbo-ui';
import { provideTranslocoScope } from '@jsverse/transloco';
import {
  FeatureModule,
  ModuleCategory,
  ModuleInfo,
  ModuleRegistryService,
} from '@sw-code/urbo-core';
import { from, of } from 'rxjs';
import { HELP_CONFIG_TOKEN, HelpModuleConfig } from './helps-tokens';

const MODULES = [UIModule];
const PROVIDERS = [
  provideTranslocoScope({
    scope: 'feature-help',
    alias: 'feature_help',
    loader: {
      en: () => import('./i18n/en.json'),
      de: () => import('./i18n/de.json'),
    },
  }),
];
export const HELP_MODULE_INFO = new InjectionToken<ModuleInfo>('HelpModuleInfoHolderToken');
const moduleId = 'help';

@NgModule({
  imports: [...MODULES],
  exports: [...MODULES],
  providers: [
    ...PROVIDERS,
    {
      provide: HELP_MODULE_INFO,
      useValue: {
        id: moduleId,
        name: 'feature_help.module_name',
        category: ModuleCategory.help,
        icon: 'help_center',
        baseRoutingPath: moduleId,
        defaultVisibility: true,
        settingsPageAvailable: false,
        isAboutAppItself: true,
        relevancy: 0,
        forYouRelevant: false,
        showInCategoriesPage: true,
        orderInCategory: 1,
      },
    },
  ],
})
export class FeatureHelpModule {
  readonly featureModule: FeatureModule<null>;

  constructor(@Inject(HELP_MODULE_INFO) private readonly helpModuleInfo: ModuleInfo) {
    this.featureModule = {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      initializeDefaultSettings: () => {},
      feedables: () => of({ items: [], totalRecords: 0 }),
      feedablesUnfiltered: () => from([]),
      info: this.helpModuleInfo,
      featureRoutes: [
        {
          path: `for-you/settings/${moduleId}`,
          loadComponent: () => {
            // #region agent log
            const activeComponentRequests = performance.getEntriesByType('resource').filter((r:any)=>r.name.includes('@ng/component')).length;
            const allRequests = performance.getEntriesByType('resource').length;
            fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-help.module.ts:71',message:'loadComponent called for help page (settings)',data:{activeComponentRequests:activeComponentRequests,totalRequests:allRequests,memoryInfo:(performance as any).memory?{usedJSHeapSize:(performance as any).memory.usedJSHeapSize,totalJSHeapSize:(performance as any).memory.totalJSHeapSize}:null},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'})}).catch(()=>{});
            // #endregion
            return import('./pages/help-page.component')
              .then((m) => {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-help.module.ts:75',message:'loadComponent import succeeded (settings)',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
                // #endregion
                return m.HelpPageComponent;
              })
              .catch((err) => {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-help.module.ts:80',message:'loadComponent import failed (settings)',data:{errorType:err.constructor.name,errorMessage:err.message,errorName:err.name},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
                // #endregion
                throw err;
              });
          },
          title: 'feature_help.dashboard.main_headings',
        },
        {
          path: `categories/${moduleId}`,
          loadComponent: () => {
            // #region agent log
            const activeComponentRequests = performance.getEntriesByType('resource').filter((r:any)=>r.name.includes('@ng/component')).length;
            const allRequests = performance.getEntriesByType('resource').length;
            fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-help.module.ts:90',message:'loadComponent called for help page (categories)',data:{activeComponentRequests:activeComponentRequests,totalRequests:allRequests,memoryInfo:(performance as any).memory?{usedJSHeapSize:(performance as any).memory.usedJSHeapSize,totalJSHeapSize:(performance as any).memory.totalJSHeapSize}:null},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'})}).catch(()=>{});
            // #endregion
            return import('./pages/help-page.component')
              .then((m) => {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-help.module.ts:94',message:'loadComponent import succeeded (categories)',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
                // #endregion
                return m.HelpPageComponent;
              })
              .catch((err) => {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-help.module.ts:99',message:'loadComponent import failed (categories)',data:{errorType:err.constructor.name,errorMessage:err.message,errorName:err.name},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
                // #endregion
                throw err;
              });
          },
          title: 'feature_help.dashboard.main_headings',
        },
      ],
    };
  }

  static forRoot(config: HelpModuleConfig): ModuleWithProviders<FeatureHelpModule> {
    return {
      ngModule: FeatureHelpModule,
      providers: [
        {
          provide: HELP_CONFIG_TOKEN,
          useValue: config,
        },
        provideAppInitializer(() => {
          const initializerFn = (
            (registry: ModuleRegistryService, module: FeatureHelpModule) => () =>
              registry.registerFeature(module.featureModule)
          )(inject(ModuleRegistryService), inject(FeatureHelpModule));
          return initializerFn();
        }),
      ],
    };
  }
}

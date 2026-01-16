import {
  Inject,
  inject,
  InjectionToken,
  ModuleWithProviders,
  NgModule,
  provideAppInitializer,
} from '@angular/core';
import { WasteService } from './services/waste.service';
import { IconService } from './services/icon.service';
import { WasteStorageLoaderService } from './services/storage-loader/waste-storage-loader.service';
import { WasteReminderService } from './services/reminder/waste-reminder.service';
import { WasteFeedablesLoaderService } from './services/feedables-loader/waste-feedables-loader.service';
import { provideTranslocoScope } from '@jsverse/transloco';
import {
  FeatureModule,
  ModuleCategory,
  ModuleInfo,
  ModuleRegistryService,
} from '@sw-code/urbo-core';
import { from, of } from 'rxjs';
import { WasteFeedItem } from './models/WasteFeedItem';
import { FeatureWasteConfig } from './models/feature-waste-config.model';

const PROVIDERS = [
  WasteService,
  IconService,
  WasteStorageLoaderService,
  WasteReminderService,
  WasteFeedablesLoaderService,
  provideTranslocoScope({
    scope: 'feature-waste',
    alias: 'feature_waste',
    loader: {
      en: () => import('./i18n/en.json'),
      de: () => import('./i18n/de.json'),
    },
  }),
];
export const WASTE_MODULE_INFO = new InjectionToken<ModuleInfo>('WasteModuleInfoHolderToken');
export const FEATURE_WASTE_CONFIG = new InjectionToken<FeatureWasteConfig>('FEATURE_WASTE_CONFIG');
const moduleId = 'waste';

@NgModule({
  providers: [
    ...PROVIDERS,
    {
      provide: WASTE_MODULE_INFO,
      useValue: {
        id: moduleId,
        name: 'feature_waste.module_name',
        category: ModuleCategory.main,
        icon: 'auto_delete',
        baseRoutingPath: moduleId,
        defaultVisibility: true,
        settingsPageAvailable: true,
        isAboutAppItself: false,
        relevancy: 0,
        forYouRelevant: true,
        showInCategoriesPage: true,
        orderInCategory: 2,
      },
    },
  ],
})
export class FeatureWasteModule {
  readonly featureModule: FeatureModule<WasteFeedItem>;

  constructor(
    @Inject(WASTE_MODULE_INFO) private readonly wasteModuleInfo: ModuleInfo,
    private readonly wasteFeedablesLoaderService: WasteFeedablesLoaderService,
  ) {
    this.featureModule = {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      initializeDefaultSettings: () => {},
      feedables: () => of({ items: [], totalRecords: 0 }),
      feedablesActivity: () => this.wasteFeedablesLoaderService.getFeedables(),
      feedablesUnfiltered: () => from([]),
      info: this.wasteModuleInfo,
      featureRoutes: [
        {
          path: `categories/${moduleId}`,
          loadComponent: () => {
            // #region agent log
            const activeComponentRequests = performance.getEntriesByType('resource').filter((r:any)=>r.name.includes('@ng/component')).length;
            const allRequests = performance.getEntriesByType('resource').length;
            fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-waste.module.ts:83',message:'loadComponent called for waste page (categories)',data:{activeComponentRequests:activeComponentRequests,totalRequests:allRequests,memoryInfo:(performance as any).memory?{usedJSHeapSize:(performance as any).memory.usedJSHeapSize,totalJSHeapSize:(performance as any).memory.totalJSHeapSize}:null},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'})}).catch(()=>{});
            // #endregion
            return import('./pages/waste-page.component')
              .then((m) => {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-waste.module.ts:87',message:'loadComponent import succeeded (waste categories)',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
                // #endregion
                return m.WastePageComponent;
              })
              .catch((err) => {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-waste.module.ts:92',message:'loadComponent import failed (waste categories)',data:{errorType:err.constructor.name,errorMessage:err.message,errorName:err.name},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
                // #endregion
                throw err;
              });
          },
          title: 'feature_waste.module_name',
        },
        {
          path: `categories/${moduleId}/settings`,
          loadComponent: () =>
            import('./pages/settings/settings-page.component').then((m) => m.SettingsPageComponent),
          title: 'feature_waste.waste-settings-menu.header',
        },
        {
          path: `for-you/settings/${moduleId}`,
          loadComponent: () =>
            import('./pages/settings/settings-page.component').then((m) => m.SettingsPageComponent),
          title: 'feature_waste.waste-settings-menu.header',
        },
        {
          path: `for-you/${moduleId}`,
          loadComponent: () => {
            // #region agent log
            const activeComponentRequests = performance.getEntriesByType('resource').filter((r:any)=>r.name.includes('@ng/component')).length;
            const allRequests = performance.getEntriesByType('resource').length;
            fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-waste.module.ts:101',message:'loadComponent called for waste page (for-you)',data:{activeComponentRequests:activeComponentRequests,totalRequests:allRequests,memoryInfo:(performance as any).memory?{usedJSHeapSize:(performance as any).memory.usedJSHeapSize,totalJSHeapSize:(performance as any).memory.totalJSHeapSize}:null},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'})}).catch(()=>{});
            // #endregion
            return import('./pages/waste-page.component')
              .then((m) => {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-waste.module.ts:105',message:'loadComponent import succeeded (waste for-you)',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
                // #endregion
                return m.WastePageComponent;
              })
              .catch((err) => {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'feature-waste.module.ts:110',message:'loadComponent import failed (waste for-you)',data:{errorType:err.constructor.name,errorMessage:err.message,errorName:err.name},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
                // #endregion
                throw err;
              });
          },
          title: 'feature_waste.module_name',
        },
        {
          path: `for-you/${moduleId}/settings`,
          loadComponent: () =>
            import('./pages/settings/settings-page.component').then((m) => m.SettingsPageComponent),
          title: 'feature_waste.waste-settings-menu.header',
        },
      ],
    };
  }

  static forRoot(config: FeatureWasteConfig): ModuleWithProviders<FeatureWasteModule> {
    return {
      ngModule: FeatureWasteModule,
      providers: [
        {
          provide: FEATURE_WASTE_CONFIG,
          useValue: config,
        },
        provideAppInitializer(() => {
          const initializerFn = (
            (registry: ModuleRegistryService, module: FeatureWasteModule) => () =>
              registry.registerFeature(module.featureModule)
          )(inject(ModuleRegistryService), inject(FeatureWasteModule));
          return initializerFn();
        }),
        provideAppInitializer(() => {
          const initializerFn = (
            (
              wasteReminderService: WasteReminderService,
              wasteStorageLoaderService: WasteStorageLoaderService,
            ) =>
            async () => {
              try {
                const wasteUserSettings = await wasteStorageLoaderService.getWasteUserSettings();

                if (!wasteUserSettings) {
                  return;
                }
                await wasteStorageLoaderService.saveWasteSettings(wasteUserSettings);

                await wasteReminderService.updateReminders(wasteUserSettings, true);
              } catch (error) {
                console.error('Error Updating Reminders:', error);
              }
            }
          )(inject(WasteReminderService), inject(WasteStorageLoaderService));
          return initializerFn();
        }),
      ],
    };
  }
}

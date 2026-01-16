import {
  Inject,
  InjectionToken,
  ModuleWithProviders,
  NgModule,
  inject,
  provideAppInitializer,
} from '@angular/core';
import { from, of } from 'rxjs';
import { provideTranslocoScope } from '@jsverse/transloco';
import {
  FeatureModule,
  ModuleCategory,
  ModuleInfo,
  ModuleRegistryService,
} from '@sw-code/urbo-core';

export interface LinkListConfig {
  id: string;
  name: string;
  category: ModuleCategory;
  icon: string;
  baseRoutingPath: string;
  orderInCategory?: number;
  links: LinkItem[];
  pageTitle: string;
  pageSubtitle: string;
}

export interface LinkItem {
  header: string;
  description: string;
  url: string;
}

export function createLinkListModuleInfoToken(id: string): InjectionToken<ModuleInfo> {
  return new InjectionToken<ModuleInfo>(`LinkListModuleInfoHolderToken_${id}`);
}

export function createLinkListConfigToken(id: string): InjectionToken<LinkListConfig> {
  return new InjectionToken<LinkListConfig>(`LinkListConfigToken_${id}`);
}

@NgModule({
  providers: [
    provideTranslocoScope({
      scope: 'feature-link-list',
      alias: 'feature_link_list',
      loader: {
        en: () => import('./i18n/en.json'),
        de: () => import('./i18n/de.json'),
      },
    }),
  ],
})
export class LinkListModule {
  readonly featureModule: FeatureModule<null>;

  private readonly moduleInfoToken: InjectionToken<ModuleInfo>;
  private readonly configToken: InjectionToken<LinkListConfig>;

  constructor(@Inject('LINK_LIST_CONFIG_ID') private readonly configId: string) {
    this.moduleInfoToken = createLinkListModuleInfoToken(configId);
    this.configToken = createLinkListConfigToken(configId);

    this.featureModule = {
      feedables: () => of({ items: [], totalRecords: 0 }),
      feedablesUnfiltered: () => from([]),
      info: {
        id: configId,
        name: 'Link List',
        category: ModuleCategory.main,
        icon: 'link',
        baseRoutingPath: configId,
        defaultVisibility: true,
        settingsPageAvailable: false,
        isAboutAppItself: false,
        relevancy: 0.5,
        forYouRelevant: false,
        showInCategoriesPage: true,
        orderInCategory: 0,
      },
      featureRoutes: [],
    };
  }

  static forRoot(config: LinkListConfig): ModuleWithProviders<LinkListModule> {
    const moduleInfoToken = createLinkListModuleInfoToken(config.id);
    const configToken = createLinkListConfigToken(config.id);

    return {
      ngModule: LinkListModule,
      providers: [
        {
          provide: 'LINK_LIST_CONFIG_ID',
          useValue: config.id,
        },
        {
          provide: moduleInfoToken,
          useValue: {
            id: config.id,
            name: config.name,
            category: config.category,
            icon: config.icon,
            baseRoutingPath: config.baseRoutingPath,
            defaultVisibility: true,
            settingsPageAvailable: false,
            isAboutAppItself: false,
            relevancy: 0.5,
            forYouRelevant: false,
            showInCategoriesPage: true,
            orderInCategory: config.orderInCategory || 0,
          },
        },
        {
          provide: configToken,
          useValue: config,
        },
        provideAppInitializer(() => {
          const registry = inject(ModuleRegistryService);
          const featureModule: FeatureModule<null> = {
            feedables: () => of({ items: [], totalRecords: 0 }),
            feedablesUnfiltered: () => from([]),
            info: {
              id: config.id,
              name: config.name,
              category: config.category,
              icon: config.icon,
              baseRoutingPath: config.baseRoutingPath,
              defaultVisibility: true,
              settingsPageAvailable: false,
              isAboutAppItself: false,
              relevancy: 0.5,
              forYouRelevant: false,
              showInCategoriesPage: true,
              orderInCategory: config.orderInCategory || 0,
            },
            featureRoutes: [
              {
                path: `categories/${config.baseRoutingPath}`,
                loadComponent: () =>
                  import('./pages/link-list-page.component').then((m) => m.LinkListPageComponent),
                title: config.pageTitle,
                data: {
                  configId: config.id,
                  config: config,
                },
              },
            ],
          };

          return registry.registerFeature(featureModule);
        }),
      ],
    };
  }
}

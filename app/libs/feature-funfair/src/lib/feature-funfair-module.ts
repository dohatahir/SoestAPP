import {
  Inject,
  inject,
  InjectionToken,
  ModuleWithProviders,
  NgModule,
  provideAppInitializer,
} from '@angular/core';
import { UIModule } from '@sw-code/urbo-ui';
import { FunfairLoaderService } from './services/feedables-loader/funfair-feedables-loader.service';
import { FunfairVisualStateService } from './services/funfair-visual-state.service';
import { FeatureModule, FeedItem, ModuleInfo, ModuleRegistryService } from '@sw-code/urbo-core';
import { from, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { FunfairMapButtonComponent } from './components/funfair-map-button/funfair-map-button.component';
import { FunfairSectionComponent } from './components/funfair-section/funfair-section.component';
import { FUNFAIR_CONFIG, FunfairConfig } from './funfair-tokens';
import { FunfairMapService } from './services/funfair-map.service';
import { FunfairSearchComponent } from './components/funfair-search/funfair-search.component';
import { FunfairFeatureMapFavouriteCard } from './components/fun-fair-map-favourite-card/funfair-feature-map-favourite-card';
import { FunfairPoiListPageComponent } from './components/funfair-poi-list/funfair-poi-list-page.component';
import { FunfairDisclaimerCardComponent } from './components/funfair-disclaimer-card/funfair-disclaimer-card.component';

const MODULES = [UIModule];
const PROVIDERS = [FunfairLoaderService, FunfairVisualStateService];
export const FUNFAIR_MODULE_INFO = new InjectionToken<ModuleInfo>('FunFairModuleInfoHolderToken');

@NgModule({
  imports: [...MODULES],
  exports: [...MODULES],
  providers: [...PROVIDERS],
})
export class FeatureFunfairModule {
  readonly featureModule: FeatureModule<FeedItem>;

  constructor(
    @Inject(FUNFAIR_MODULE_INFO) private readonly funfairModuleInfo: ModuleInfo,
    private readonly funfairMapService: FunfairMapService,
  ) {
    this.featureModule = {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      initializeDefaultSettings: () => {},
      feedables: () => of({ items: [], totalRecords: 0 }),
      registerSpecialMap: () => this.funfairMapService.getFunFairData(),
      favouritesComponent: FunfairFeatureMapFavouriteCard,
      searchMapComponent: FunfairSearchComponent,
      poiListMapComponent: FunfairPoiListPageComponent,
      disclaimerComponent: FunfairDisclaimerCardComponent,
      search: (searchTerm: string, page?: number, size?: number) =>
        from(this.funfairMapService.getBySearchTerm(searchTerm, page, size)).pipe(
          switchMap((result) => result),
          map((result) => ({
            items: result.items,
            total: result.total,
          })),
        ),
      filterMapImages: {
        position1: {
          dark: '/assets/feature-funfair/illustrations/skyline-dark.svg',
          light: '/assets/feature-funfair/illustrations/skyline-light.svg',
        },
        position2: {
          dark: '/assets/feature-funfair/illustrations/variation-2-dark.svg',
          light: '/assets/feature-funfair/illustrations/variation-2-light.svg',
        },
        position3: {
          dark: '/assets/feature-funfair/illustrations/variation-3-dark.svg',
          light: '/assets/feature-funfair/illustrations/variation-3-light.svg',
        },
      },
      info: this.funfairModuleInfo,
      getCustomMapButton: () =>
        of({
          component: FunfairMapButtonComponent,
        }),
      featureRoutes: [
        {
          path: `categories/${this.funfairModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/funfair-page.component').then((m) => m.FunfairPageComponent),
          title: 'feature_funfair.module_name',
        },
        {
          path: `search/results/${this.funfairModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/funfair-page.component').then((m) => m.FunfairPageComponent),
          title: 'feature_funfair.module_name',
        },
        {
          path: `search/results/${this.funfairModuleInfo.id}/:id`,
          loadComponent: () =>
            import('./components/funfair-search-details/funfair-search-details-page.component').then(
              (m) => m.FunfairSearchDetailsPageComponent,
            ),
          title: 'feature_funfair.module_name',
        },
        {
          path: `categories/${this.funfairModuleInfo.id}/events`,
          loadComponent: () =>
            import('./pages/funfair-events/funfair-events-page.component').then(
              (m) => m.FunfairEventsPageComponent,
            ),
          title: 'feature_funfair.module_name',
        },
        {
          path: `categories/${this.funfairModuleInfo.id}/events/:id`,
          loadComponent: () =>
            import('./pages/funfair-events/funfair-event-details-page/funfair-event-details-page.component').then(
              (m) => m.FunfairEventDetailsPageComponent,
            ),
          title: 'feature_funfair.module_name',
        },
        {
          path: `categories/${this.funfairModuleInfo.id}/:pageKey`,
          loadComponent: () =>
            import('./pages/funfair-content-page/funfair-content-page.component').then(
              (m) => m.FunfairContentPageComponent,
            ),
          title: 'feature_funfair.module_name',
        },
        {
          path: `for-you/${this.funfairModuleInfo.id}`,
          loadComponent: () =>
            import('./pages/funfair-page.component').then((m) => m.FunfairPageComponent),
          title: 'feature_funfair.module_name',
        },
        {
          path: `for-you/${this.funfairModuleInfo.id}/events`,
          loadComponent: () =>
            import('./pages/funfair-events/funfair-events-page.component').then(
              (m) => m.FunfairEventsPageComponent,
            ),
          title: 'feature_funfair.module_name',
        },
        {
          path: `for-you/${this.funfairModuleInfo.id}/events/:id`,
          loadComponent: () =>
            import('./pages/funfair-events/funfair-event-details-page/funfair-event-details-page.component').then(
              (m) => m.FunfairEventDetailsPageComponent,
            ),
          title: 'feature_funfair.module_name',
        },
        {
          path: `for-you/${this.funfairModuleInfo.id}/:pageKey`,
          loadComponent: () =>
            import('./pages/funfair-content-page/funfair-content-page.component').then(
              (m) => m.FunfairContentPageComponent,
            ),
          title: 'feature_funfair.module_name',
        },
      ],
      getCustomForYouSection: () =>
        of({
          component: FunfairSectionComponent,
        }),
    };
  }

  static forRoot(funfairConfig: FunfairConfig): ModuleWithProviders<FeatureFunfairModule> {
    return {
      ngModule: FeatureFunfairModule,
      providers: [
        {
          provide: FUNFAIR_CONFIG,
          useValue: funfairConfig,
        },
        provideAppInitializer(() => {
          const initializerFn = (
            (registry: ModuleRegistryService, module: FeatureFunfairModule) => () =>
              registry.registerFeature(module.featureModule)
          )(inject(ModuleRegistryService), inject(FeatureFunfairModule));
          return initializerFn();
        }),
      ],
    };
  }
}

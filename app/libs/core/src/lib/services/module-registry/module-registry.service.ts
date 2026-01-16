import { inject, Injectable, Type } from '@angular/core';
import { CanActivateFn, Routes } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  concatMap,
  forkJoin,
  from,
  map,
  Observable,
  of,
  reduce,
  take,
  toArray,
} from 'rxjs';
import { filter } from 'rxjs/operators';
import {
  FeatureModule,
  FeedResult,
  FeedUserSettings,
  FilterMapImages,
  MapIntegration,
  ModuleFullSettings,
} from '../../interfaces/feature-module.interface';
import { SettingsPersistenceService } from '../settings-persistence/settings-persistence-service';
import { MenuItem, ModuleInfo } from '../../models/menu.model';
import { OnboardingComponentInfo } from '../../interfaces/onboarding-component-info.interface';
import { FeedItem } from '../../models/feed-item.model';
import { StorageKeyType } from '../../enums/storage-key.type';

@Injectable()
export class ModuleRegistryService {
  features: FeatureModule<FeedItem | null>[] = [];
  private readonly settingsPersistenceService = inject(SettingsPersistenceService);
  private visibilitySettingsSubjects: {
    [moduleId: string]: BehaviorSubject<boolean>;
  } = {};

  async registerFeature(featureModule: FeatureModule<FeedItem | null>): Promise<void> {
    const visibility = await this.getValuesModuleVisibilitySettings(featureModule.info);

    if (visibility.length === 0) {
      await this.saveModuleVisibilitySettings(
        featureModule.info,
        featureModule.info.defaultVisibility,
      );
    }

    this.features.push(featureModule);
  }

  getFeatureModules(): FeatureModule<FeedItem | null>[] {
    return this.features;
  }

  getById(id: string): FeatureModule<FeedItem | null> | undefined {
    return this.features.find((feature) => feature.info.id === id);
  }

  getModulesWithSpecialMap(): Array<
    FeatureModule<FeedItem | null> & {
      registerSpecialMap: () => Observable<MapIntegration>;
    }
  > {
    return this.features.filter(
      (
        m,
      ): m is FeatureModule<FeedItem | null> & {
        registerSpecialMap: () => Observable<MapIntegration>;
      } => !!m.registerSpecialMap,
    );
  }

  /** Load all integrations (errors per module are caught => `undefined` in that slot). */
  getSpecialMapIntegrations$(): Observable<Array<MapIntegration | undefined>> {
    const modules = this.getModulesWithSpecialMap();
    if (modules.length === 0) return of([]);

    const streams = modules.map((m) =>
      m.registerSpecialMap().pipe(
        take(1),
        catchError((err) => {
          console.warn('Error loading special map integration:', err);
          return of(undefined as MapIntegration | undefined);
        }),
      ),
    );

    return combineLatest(streams);
  }

  /** Convenience: only the first integration (keeps old call sites simple). */
  getFirstSpecialMapIntegration$(): Observable<MapIntegration | undefined> {
    return this.getSpecialMapIntegrations$().pipe(map((list) => list[0]));
  }

  getModulesByCustomMapButton(): (FeatureModule<FeedItem | null> & {
    getCustomMapButton: () => Observable<{ component: Type<FeedItem | null> }>;
  })[] {
    return this.features.filter(
      (
        feature,
      ): feature is FeatureModule<FeedItem | null> & {
        getCustomMapButton: () => Observable<{ component: Type<FeedItem | null> }>;
      } => feature.getCustomMapButton !== undefined,
    );
  }

  getModulesByFilterMapImages(): Array<
    FeatureModule<FeedItem | null> & { filterMapImages: FilterMapImages }
  > {
    return this.features.filter(
      (feature): feature is FeatureModule<FeedItem | null> & { filterMapImages: FilterMapImages } =>
        ModuleRegistryService.hasCompleteFilterMapImages(feature),
    );
  }

  getModulesByDisclaimerComponent(): (FeatureModule<FeedItem | null> & {
    disclaimerComponent: Type<unknown>;
  })[] {
    return this.features.filter(
      (
        feature,
      ): feature is FeatureModule<FeedItem | null> & { disclaimerComponent: Type<unknown> } =>
        feature.disclaimerComponent !== undefined,
    );
  }

  getModulesByFavouritesComponent(): (FeatureModule<FeedItem | null> & {
    favouritesComponent: Type<unknown>;
  })[] {
    return this.features.filter(
      (
        feature,
      ): feature is FeatureModule<FeedItem | null> & { favouritesComponent: Type<unknown> } =>
        feature.favouritesComponent !== undefined,
    );
  }

  private static hasCompleteFilterMapImages(
    feature: FeatureModule<FeedItem | null> | undefined,
  ): feature is FeatureModule<FeedItem | null> & { filterMapImages: FilterMapImages } {
    if (!feature || !feature.filterMapImages) return false;
    const imgs = feature.filterMapImages as FilterMapImages;
    return (
      !!imgs.position1?.dark &&
      !!imgs.position1?.light &&
      !!imgs.position2?.dark &&
      !!imgs.position2?.light &&
      !!imgs.position3?.dark &&
      !!imgs.position3?.light
    );
  }

  getModuleInfos(filterFn?: (moduleInfo: ModuleInfo) => boolean): ModuleInfo[] {
    let moduleInfos = this.features.map((feature) => feature.info);

    if (filterFn) {
      moduleInfos = moduleInfos.filter(filterFn);
    }

    return moduleInfos;
  }

  getAllModuleFullSettings(): Observable<ModuleFullSettings[]> {
    return from(this.features).pipe(
      concatMap((feature) => {
        const userSettings$ = this.getUserSettingsObservable(feature);

        const visibility$ = from(this.getValuesModuleVisibilitySettings(feature.info)).pipe(
          map((visibilityValues) =>
            visibilityValues.length > 0 ? visibilityValues[0] : feature.info.defaultVisibility,
          ),
        );

        return forkJoin([userSettings$, visibility$]).pipe(
          map(([userSetting, isVisible]) => ({
            ...userSetting,
            isVisible,
          })),
        );
      }),
      toArray(),
      map((modules) =>
        modules.filter((m): m is ModuleFullSettings => m.isVisible && m.feedItemType.trim() !== ''),
      ),
    );
  }

  getMatchingModuleInfo(
    moduleInfos: ModuleInfo[],
    baseRoutingPath: string,
  ): ModuleInfo | undefined {
    return moduleInfos.find((moduleInfo) => moduleInfo.baseRoutingPath === baseRoutingPath);
  }

  async initializeDefaultModuleSettings() {
    for (const feature of this.features) {
      if (!feature.initializeDefaultSettings) {
        return;
      }
      feature.initializeDefaultSettings();

      const moduleInfo = feature.info;
      const currentVisibility = await this.getValuesModuleVisibilitySettings(moduleInfo);

      if (currentVisibility.length === 0) {
        await this.saveModuleVisibilitySettings(moduleInfo, moduleInfo.defaultVisibility);
      }
    }
  }

  getOnboardingComponents(): OnboardingComponentInfo[] {
    return this.features
      .filter((feature) => feature.onboardingComponent != null)
      .map((feature) => ({
        component: feature.onboardingComponent,
        moduleInfo: feature.info,
        isLaterSelected: !feature.info.defaultVisibility,
        isActivateSelected: feature.info.defaultVisibility,
      }));
  }

  getFeedables(page: number): Observable<FeedItem[]> {
    return from(this.features).pipe(
      concatMap((feature) =>
        feature.feedables
          ? feature.feedables(page)
          : of(ModuleRegistryService.emptyFeedResult<FeedItem | null>()),
      ),
      reduce(
        (acc: FeedItem[], { items }: FeedResult<FeedItem | null>) => [
          ...acc,
          ...items.filter((i): i is FeedItem => i !== null),
        ],
        [],
      ),
    );
  }

  getFeedablesUpcoming(page: number, startDate?: Date, endDate?: Date): Observable<FeedItem[]> {
    return this.aggregateOptionalFeed((f) => f.feedablesUpcoming, page, startDate, endDate);
  }

  getFeedablesUnfiltered(page: number): Observable<FeedItem[]> {
    return this.aggregateOptionalFeed((f) => f.feedablesUnfiltered, page);
  }

  getFeedablesActivity(page: number): Observable<FeedItem[]> {
    return this.aggregateOptionalFeed((f) => f.feedablesActivity, page);
  }

  getPriorityFeedables(): Observable<FeedItem[]> {
    return this.aggregateOptionalFeed((f) => f.getPriorityFeedables);
  }

  getHighlightedFeedables(page: number): Observable<FeedItem[]> {
    return this.aggregateOptionalFeed((f) => f.feedablesHighlighted, page);
  }

  getFeatureRoutes(): Routes {
    return this.features.reduce<Routes>((acc, feature) => acc.concat(feature.featureRoutes), []);
  }

  getCoreRoutes(): Routes {
    return this.features.reduce<Routes>((acc, feature) => acc.concat(feature.coreRoutes ?? []), []);
  }

  getCoreGuards(): CanActivateFn[] {
    return this.features.reduce<CanActivateFn[]>(
      (acc, feature) => acc.concat(feature.coreGuards ?? []),
      [],
    );
  }

  async getModuleVisibility(moduleInfos: ModuleInfo[], menuItem: MenuItem): Promise<boolean> {
    const match = this.getMatchingModuleInfo(moduleInfos, menuItem.baseRoutingPath);

    if (!match) {
      console.error(`Module ${menuItem.baseRoutingPath} cannot be found`);
      return false;
    }

    const values = await this.settingsPersistenceService.getSettingsValues(
      match,
      StorageKeyType.MODULE_VISIBILITY,
    );

    const boolValues = values.filter((v): v is boolean => typeof v === 'boolean');
    return boolValues.length > 0 ? boolValues[0] : match.defaultVisibility;
  }

  getModuleVisibilityWithUpdates(moduleInfo: ModuleInfo): Observable<boolean> {
    if (!this.visibilitySettingsSubjects[moduleInfo.id]) {
      this.visibilitySettingsSubjects[moduleInfo.id] = new BehaviorSubject<boolean>(
        moduleInfo.defaultVisibility,
      );

      void this.getValuesModuleVisibilitySettings(moduleInfo).then((values) => {
        const isVisible = values.length > 0 ? values[0] : moduleInfo.defaultVisibility;
        this.visibilitySettingsSubjects[moduleInfo.id].next(isVisible);
      });
    }

    return this.visibilitySettingsSubjects[moduleInfo.id].asObservable();
  }

  async getValuesModuleVisibilitySettings(moduleInfo: ModuleInfo): Promise<boolean[]> {
    const values = await this.settingsPersistenceService.getSettingsValues(
      moduleInfo,
      StorageKeyType.MODULE_VISIBILITY,
    );

    return values.filter((v): v is boolean => typeof v === 'boolean');
  }

  async getAllModuleVisibilitySettings(
    moduleInfo: ModuleInfo,
  ): Promise<Record<string, boolean | string> | null> {
    return await this.settingsPersistenceService.getSettings(
      moduleInfo,
      StorageKeyType.MODULE_VISIBILITY,
    );
  }

  async saveModuleVisibilitySettings(moduleInfo: ModuleInfo, isVisible: boolean) {
    await this.settingsPersistenceService.saveSettings(
      moduleInfo,
      StorageKeyType.MODULE_VISIBILITY,
      { [moduleInfo.baseRoutingPath]: isVisible },
    );

    if (this.visibilitySettingsSubjects[moduleInfo.id]) {
      this.visibilitySettingsSubjects[moduleInfo.id].next(isVisible);
    }
  }

  getByBaseRoutingPath(baseRoutingPath: string): ModuleInfo | undefined {
    return this.features?.find((feature) => feature.info.baseRoutingPath === baseRoutingPath)?.info;
  }

  private getUserSettingsForFeature(
    feature: FeatureModule<FeedItem | null>,
  ): Observable<{ [id: string]: FeedUserSettings }> {
    return feature.getUserSettings
      ? from(feature.getUserSettings()).pipe(map((settings) => ({ [feature.info.id]: settings })))
      : of({ [feature.info.id]: { sources: [], categoryIds: [] } });
  }

  private getUserSettingsObservable(
    feature: FeatureModule<FeedItem | null>,
  ): Observable<ModuleFullSettings> {
    if (feature.getUserSettings) {
      return from(feature.getUserSettings()).pipe(
        map((settings: FeedUserSettings) => ({
          moduleName: feature.info.id,
          settings,
          isVisible: false,
          feedItemType: feature.feedItemType ?? '',
        })),
      );
    } else {
      return of({
        moduleName: feature.info.id,
        settings: { sources: [], categoryIds: [] },
        isVisible: false,
        feedItemType: feature.feedItemType ?? '',
      });
    }
  }

  private static emptyFeedResult<T>(): FeedResult<T> {
    return { items: [], totalRecords: 0 };
  }

  private aggregateOptionalFeed(
    extractor: (
      feature: FeatureModule<FeedItem | null>,
    ) =>
      | ((
          page: number,
          startDate?: Date,
          endDate?: Date,
        ) => Observable<FeedResult<FeedItem | null>>)
      | undefined,
    page?: number,
    startDate?: Date,
    endDate?: Date,
  ): Observable<FeedItem[]> {
    return from(this.features).pipe(
      filter((feature) => extractor(feature) !== undefined),
      concatMap((feature) => {
        const fn = extractor(feature);
        return fn
          ? fn(page ?? 1, startDate, endDate)
          : of(ModuleRegistryService.emptyFeedResult<FeedItem | null>());
      }),
      reduce(
        (acc: FeedItem[], { items }: FeedResult<FeedItem | null>) => [
          ...acc,
          ...items.filter((i): i is FeedItem => i !== null),
        ],
        [],
      ),
    );
  }
}

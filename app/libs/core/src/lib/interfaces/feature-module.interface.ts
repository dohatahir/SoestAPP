import { ModuleInfo } from '../models/menu.model';
import { CanActivateFn, Routes } from '@angular/router';
import { Observable } from 'rxjs';
import { FeedItem } from '../models/feed-item.model';
import { Type } from '@angular/core';
import { Category } from '../models/category.model';
import { Poi } from '../models/poi.model';

export type FilterMapImages = {
  position1: { dark: string; light: string };
  position2: { dark: string; light: string };
  position3: { dark: string; light: string };
};

export interface FeatureModule<T extends FeedItem | null> {
  info: ModuleInfo;
  featureRoutes: Routes;
  coreGuards?: CanActivateFn[];
  coreRoutes?: Routes;
  onboardingComponent?: Type<unknown>;
  registerMap?: () => Observable<MapIntegration>;
  registerSpecialMap?: () => Observable<MapIntegration>;
  feedables?: (page: number) => Observable<FeedResult<T>>;
  feedablesUpcoming?: (page: number) => Observable<FeedResult<T>>;
  feedablesUnfiltered?: (page: number) => Observable<FeedResult<T>>;
  feedablesActivity?: (page: number) => Observable<FeedResult<T>>;
  feedablesHighlighted?: (page: number) => Observable<FeedResult<T>>;
  getPriorityFeedables?: () => Observable<FeedResult<T>>;
  getUserSettings?: () => Promise<FeedUserSettings>;
  initializeDefaultSettings?: () => void;
  feedItemType?: string;
  getCustomForYouSection?: () => Observable<FeatureSection>;
  getCustomMapButton?: () => Observable<{ component: Type<unknown> }>;
  searchMapComponent?: Type<unknown>;
  poiListMapComponent?: Type<unknown>;
  favouritesComponent?: Type<unknown>;
  disclaimerComponent?: Type<unknown>;
  filterMapImages?: FilterMapImages;

  search?(
    searchTerm: string,
    page?: number,
    size?: number,
  ): Observable<{ items: T[]; total: number }>;
}

export interface FeedResult<T> {
  items: T[];
  totalRecords: number;
}

export interface MapIntegration {
  category: Category;
  categories?: Category[];
  poi: Poi[];
  layerComponent?: Type<unknown>;
  translationKey?: string;
  mainIcon?: string;
}

export interface ModuleFullSettings {
  moduleName: string;
  settings: FeedUserSettings;
  isVisible: boolean;
  feedItemType: string;
}

export interface FeedUserSettings {
  sources: string[];
  categoryIds: string[];
}

export interface FeatureSection {
  component: Type<unknown>;
}

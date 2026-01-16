import { Type } from '@angular/core';
import { ModuleInfo } from './menu.model';
import { BaseCategory } from './base-category.model';
import { CustomIcon } from './custom-icon';
import { StorageKeyType } from '../enums/storage-key.type';
import { PerTheme } from '../services/design/theme';

export class Category extends BaseCategory {
  sourceCategories?: Array<string>;
  source: 'API' | 'MODULE';
  moduleInfo?: ModuleInfo;
  groupCategory?: GroupCategory;
  storageKeyType: StorageKeyType;
  customIcon: CustomIcon | undefined;
  dashboardComponent?: Type<unknown>;
  detailsComponent?: Type<unknown>;
  mapSearchComponent?: Type<unknown>;

  constructor({
    id,
    sourceCategories,
    localizedNames = [],
    moduleInfo,
    source = 'MODULE',
    storageKeyType = StorageKeyType.SPECIAL_MAP,
    groupCategory,
    customIcon,
    dashboardComponent,
    detailsComponent,
    mapSearchComponent,
  }: {
    id: string;
    sourceCategories?: Array<string>;
    localizedNames?: Array<CategoryLocalization>;
    moduleInfo?: ModuleInfo;
    source?: 'API' | 'MODULE';
    storageKeyType?: StorageKeyType;
    groupCategory?: GroupCategory;
    customIcon?: CustomIcon;
    dashboardComponent?: Type<unknown>;
    detailsComponent?: Type<unknown>;
    mapSearchComponent?: Type<unknown>;
  }) {
    super(id, localizedNames);
    this.sourceCategories = sourceCategories;
    this.moduleInfo = moduleInfo;
    this.source = source;
    this.groupCategory = groupCategory;
    this.storageKeyType = storageKeyType;
    this.customIcon = customIcon;
    this.dashboardComponent = dashboardComponent;
    this.detailsComponent = detailsComponent;
    this.mapSearchComponent = mapSearchComponent;
  }

  static of({
    id,
    moduleInfo,
    sourceCategories,
    localizedNames,
    storageKeyType,
    groupCategory,
    customIcon,
    dashboardComponent,
    detailsComponent,
    mapSearchComponent,
  }: {
    id: string;
    moduleInfo: ModuleInfo;
    sourceCategories?: Array<string>;
    localizedNames?: Array<CategoryLocalization>;
    storageKeyType?: StorageKeyType;
    groupCategory?: GroupCategory;
    customIcon: CustomIcon | undefined;
    dashboardComponent?: Type<unknown>;
    detailsComponent?: Type<unknown>;
    mapSearchComponent?: Type<unknown>;
  }): Category {
    return new Category({
      id,
      sourceCategories,
      localizedNames,
      moduleInfo,
      storageKeyType,
      source: 'MODULE',
      groupCategory,
      customIcon,
      dashboardComponent,
      detailsComponent,
      mapSearchComponent,
    });
  }

  get icon(): string {
    return this.customIcon?.fileName ?? 'location_on';
  }
}

export class GroupCategory extends BaseCategory {
  customIcon: CustomIcon;
  storageKeyType: StorageKeyType;

  constructor(
    id: string,
    localizedNames: Array<CategoryLocalization>,
    storageKeyType: StorageKeyType,
    customIcon?: CustomIcon,
  ) {
    super(id, localizedNames);
    this.customIcon = customIcon ?? new CustomIcon('location_on');
    this.storageKeyType = storageKeyType;
  }

  get icon(): string {
    return this.customIcon.fileName ?? 'location_on';
  }

  get color(): PerTheme<string | undefined> {
    return this.customIcon.color;
  }
}

interface CategoryLocalization {
  value: string;
  language: Language;
}

export type Language = 'DE' | 'EN';

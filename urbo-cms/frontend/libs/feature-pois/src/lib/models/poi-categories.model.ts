import { I18nString } from '@sw-code/urbo-cms-core';

export class PoiCategory {
  id: string;
  title: I18nString;
  sourceCategories: string[];
  filename?: string;
  groupCategoryId?: string;
  sortOrder?: number;
  colors?: ThemeColors;

  constructor(
    id: string,
    title?: I18nString,
    sourceCategories?: string[],
    groupCategoryId?: string,
    sortOrder?: number,
    hexColor?: ThemeColors,
    filename?: string,
  ) {
    this.title = title ?? new I18nString('', '');
    this.sourceCategories = sourceCategories ?? [];
    this.id = id;
    this.groupCategoryId = groupCategoryId;
    this.sortOrder = sortOrder;
    this.colors = hexColor;
    this.filename = filename;
  }
}

export interface ThemeColors {
  lightThemeHexColor?: string;
  darkThemeHexColor?: string;
}

export class PoiGroupCategory {
  id: string;
  title: I18nString;
  sortOrder: number;
  colors?: ThemeColors;
  iconFilename?: string;

  constructor(
    id: string,
    title?: I18nString,
    sortOrder?: number,
    hexColor?: ThemeColors,
    iconFilename?: string,
  ) {
    this.id = id;
    this.title = title ?? new I18nString('', '');
    this.sortOrder = sortOrder ?? 0;
    this.colors = hexColor;
    this.iconFilename = iconFilename;
  }
}

export class MultiSelectPoiCategory {
  label: string;
  value: string;
  apiSource: string;

  constructor(label: string, value: string, apiSource: string) {
    this.label = label;
    this.value = value;
    this.apiSource = apiSource;
  }
}

export interface Icon {
  key: string;
}

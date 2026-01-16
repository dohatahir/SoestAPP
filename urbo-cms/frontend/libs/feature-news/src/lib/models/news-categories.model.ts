import { I18nString } from '@sw-code/urbo-cms-core';

export class NewsCategory {
  id: string;
  title: I18nString;
  sourceCategories: string[];

  constructor(id: string, title?: I18nString, sourceCategories?: string[]) {
    this.title = title ?? new I18nString('', '');
    this.sourceCategories = sourceCategories ?? [];
    this.id = id;
  }
}

export class MultiSelectNewsCategory {
  label: string;
  value: string;
  apiSource: string;

  constructor(label: string, value: string, apiSource: string) {
    this.label = label;
    this.value = value;
    this.apiSource = apiSource;
  }
}

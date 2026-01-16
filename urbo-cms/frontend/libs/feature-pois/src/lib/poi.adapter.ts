import { Observable } from 'rxjs';
import { Poi } from './models/poi.model';
import { PoiCategory, PoiGroupCategory } from './models/poi-categories.model';
import { GroupedSourceCategory, SourceCategory } from '@sw-code/urbo-cms-core';

export abstract class PoiAdapter {
  abstract getPois(
    page: number,
    rows: number,
  ): Observable<{ content: Poi[]; totalRecords: number }>;

  abstract getPoi(id: string): Observable<Poi>;

  abstract searchPois(
    searchTerm?: string,
    page?: number,
    size?: number,
    filter?: string,
  ): Observable<{ items: Poi[]; total: number }>;

  abstract deletePoiById(id: string): Observable<void>;

  abstract deleteAllPois(): Observable<void>;

  abstract getCategories(): Observable<PoiCategory[]>;

  abstract getCategoryGroups(): Observable<PoiGroupCategory[]>;

  abstract createCategory(category: PoiCategory): Observable<PoiCategory>;

  abstract createCategoryGroup(categoryGroup: PoiGroupCategory): Observable<PoiGroupCategory>;

  abstract updateCategoryGroup(categoryGroup: PoiGroupCategory): Observable<PoiGroupCategory>;

  abstract deleteCategoryGroup(categoryGroupId: string): Observable<void>;

  abstract getSourceCategories(): Observable<SourceCategory[]>;

  abstract getUnmappedSourceCategories(): Observable<GroupedSourceCategory[]>;

  abstract updateCategory(category: PoiCategory): Observable<PoiCategory>;

  abstract deleteCategory(category: PoiCategory): Observable<void>;

  abstract updateCategoryOrder(categories: { id: string; order: number }[]): Observable<void>;

  abstract updateCategoryGroupOrder(
    groupCategories: { id: string; order: number }[],
  ): Observable<void>;

  abstract uploadFile(file: Blob): Observable<string>;
}

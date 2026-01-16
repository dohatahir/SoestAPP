import { Injectable } from '@angular/core';
import { getDistance } from 'geolib';
import { BehaviorSubject, debounceTime, ReplaySubject, Subject } from 'rxjs';
import { PageType } from '../../enums/page-type.enum';
import { Category } from '../../models/category.model';

@Injectable({ providedIn: 'root' })
export class MapNavigationService {
  private readonly isOnCategoryListPageSubject = new BehaviorSubject<boolean>(false);
  isOnCategoryListPage$ = this.isOnCategoryListPageSubject.asObservable();

  private readonly isOnCategoryDetailsPageSubject = new BehaviorSubject<boolean>(false);
  isOnCategoryDetailsPage$ = this.isOnCategoryDetailsPageSubject.asObservable();

  private readonly updateModuleCategoryNameSubject = new BehaviorSubject<string | undefined>(
    undefined,
  );
  updateModuleCategoryName$ = this.updateModuleCategoryNameSubject.asObservable();

  private readonly _searchQuery$ = new BehaviorSubject<string>('');
  readonly searchQuery$ = this._searchQuery$.asObservable();
  readonly debouncedSearchQuery$ = this.searchQuery$.pipe(debounceTime(300));

  // TODO Remove Quick Fix
  private readonly _searchState$ = new BehaviorSubject<boolean>(false);
  readonly searchState$ = this._searchState$.asObservable();

  private readonly updateMapSubject = new BehaviorSubject<{
    categoryId: string;
    categoryDetailsId: string;
    selectedCategories: PageType[];
    pageType: PageType;
    categoryName: string;
    triggeredPoiViewByList: boolean;
    selectedCategoryIds?: string[];
  } | null>(null);
  mapEvents$ = this.updateMapSubject.asObservable();

  private readonly filterCategoriesSubject = new ReplaySubject<Category[]>(1);

  readonly filterCategories$ = this.filterCategoriesSubject.asObservable();

  private readonly popPageListSubject = new Subject<void>();
  popPageList$ = this.popPageListSubject.asObservable();

  private readonly popPageDetailsSubject = new Subject<void>();
  popPageDetails$ = this.popPageDetailsSubject.asObservable();

  setIsOnCategoryListPage(value: boolean) {
    this.isOnCategoryListPageSubject.next(value);
  }

  setIsOnCategoryDetailsPage(value: boolean) {
    this.isOnCategoryDetailsPageSubject.next(value);
  }

  setModuleUpdateCategoryName(categoryName: string | undefined) {
    this.updateModuleCategoryNameSubject.next(categoryName);
  }

  setUpdateMap(
    categoryId: string,
    categoryDetailsId: string,
    selectedCategories: PageType[],
    pageType: PageType,
    categoryName: string,
    triggeredPoiViewByList: boolean,
    selectedCategoryIds?: string[],
  ) {
    this.updateMapSubject.next({
      categoryId,
      categoryDetailsId,
      selectedCategories,
      pageType,
      categoryName,
      triggeredPoiViewByList,
      selectedCategoryIds,
    });
  }

  setSearchQuery(term: string): void {
    this._searchQuery$.next(term);
  }

  handleSearchState(state: boolean): void {
    this._searchState$.next(state);
  }

  calculateDistance(coord1: [number, number], coord2: [number, number]): number {
    return getDistance(
      { latitude: coord1[1], longitude: coord1[0] },
      { latitude: coord2[1], longitude: coord2[0] },
    );
  }

  setFilterCategories(categories: Category[]): void {
    this.filterCategoriesSubject.next(categories ?? []);
  }
}

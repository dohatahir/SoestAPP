import { inject, Injectable } from '@angular/core';
import {
  Category,
  CORE_MODULE_CONFIG,
  CoreAdapter,
  CustomIcon,
  DomPurifyConfigType,
  FeedFilterCriteria,
  FeedItem,
  Poi,
} from '@sw-code/urbo-core';
import {
  CategoryApiClient,
  CategoryResponseDto,
  CategoryType,
  PoisApiClient,
  V1PoisGet200Response,
} from '@sw-code/urbo-backend-api';
import {
  FeedApiClient,
  PoisApiClient as SearchPoiClient,
  SearchRequestDto,
} from '@sw-code/urbo-search-api';
import { catchError, forkJoin, Observable, of, shareReplay, switchMap, timeout } from 'rxjs';
import { DefaultFileApiClient, FileResponse } from '@sw-code/urbo-file-api';
import { map, take } from 'rxjs/operators';
import { createFeedItem, mapPoi, mapPoiWithDistance } from './mapper/poi.mapper';
import {
  buildCategoryIdsFilter,
  buildSourcesFilter,
  buildTypeFilter,
  combineFilters,
} from './feed-query-builder';
import { FeedItemMapper } from './mapper/feed-item.mapper';
import { mapCategory } from './mapper/category.mapper';
import { BaseContentFormatterPipe, NEWS_MODULE_INFO } from '@sw-code/urbo-feature-news';
import { EVENTS_MODULE_INFO } from '@sw-code/urbo-feature-events';
import { HttpClient } from '@angular/common/http';
import { EmptyFeedCardComponent } from './empty-feed-card.component';

type HasCustomIcon = { customIcon?: CustomIcon };
type MaybeGroupWithIcon = { groupCategory?: { customIcon?: CustomIcon } };

@Injectable()
export class DefaultCoreAdapter implements CoreAdapter {
  private readonly iconCache = new Map<string, Observable<string | null>>();

  private readonly categoryClient = inject(CategoryApiClient);
  private readonly poiClient = inject(PoisApiClient);
  private readonly searchPoiClient = inject(SearchPoiClient);
  private readonly fileApiClient = inject(DefaultFileApiClient);
  private readonly feedApi = inject(FeedApiClient);
  private readonly config = inject(CORE_MODULE_CONFIG);
  private readonly newsModuleInfo = inject(NEWS_MODULE_INFO);
  private readonly eventModuleInfo = inject(EVENTS_MODULE_INFO);
  private readonly httpClient = inject(HttpClient);
  private readonly contentFormatter = inject(BaseContentFormatterPipe);

  getPoiCategories(): Observable<Category[]> {
    return this.categoryClient.v1CategoriesGet(CategoryType.Pois).pipe(
      take(1),
      switchMap((dtos: CategoryResponseDto[]) => {
        const categories = dtos.map((dto) => mapCategory(dto));

        const updatedCategories$ = categories.map((category) =>
          this.updateIcons(category, `category ${category.id}`, this.iconCache),
        );
        return updatedCategories$.length ? forkJoin(updatedCategories$) : of(categories);
      }),
    );
  }

  getPoiById(id: string): Observable<Poi> {
    return this.poiClient.v1PoisIdGet(id).pipe(
      take(1),
      map((dto) => mapPoi(dto)),
    );
  }

  getPois(categoryIds: string[]): Observable<Poi[]> {
    return this.poiClient.v1PoisGet(0, 2000, undefined, categoryIds).pipe(
      take(1),
      switchMap((response: V1PoisGet200Response) => {
        const pois = (response.content ?? []).map((dto) => mapPoi(dto));

        const poisWithUpdatedIcons$ = pois.map((poi) => {
          const updatedCategories$ = poi.categories.map((category) =>
            this.updateIcons(category, 'poi category', this.iconCache),
          );
          return updatedCategories$.length
            ? forkJoin(updatedCategories$).pipe(map(() => poi))
            : of(poi);
        });

        return poisWithUpdatedIcons$.length ? forkJoin(poisWithUpdatedIcons$) : of(pois);
      }),
    );
  }

  private getCustomIconUrl(
    fileName: string,
    context: string,
    cache?: Map<string, Observable<string | null>>,
  ): Observable<string | null> {
    if (cache) {
      let cachedRequest$ = cache.get(fileName);
      if (!cachedRequest$) {
        cachedRequest$ = this.getIconUrlObservable(fileName, context).pipe(shareReplay(1));
        cache.set(fileName, cachedRequest$);
      }
      return cachedRequest$;
    } else {
      return this.getIconUrlObservable(fileName, context);
    }
  }

  private getIconUrlObservable(fileName: string, context: string): Observable<string | null> {
    // Skip fetching default Material Icons - they don't exist in S3
    const defaultIcons = ['location_on'];
    if (defaultIcons.includes(fileName)) {
      return of(null);
    }

    return this.fileApiClient
      .filesFileNameUrlGet(fileName, 'body', false, {
        httpHeaderAccept: 'application/json',
      })
      .pipe(
        switchMap((response: FileResponse) => {
          if (!response.url) {
            throw new Error(`URL not found for file ${fileName}`);
          }
          return this.httpClient.get(response.url, { responseType: 'blob' });
        }),
        map((blob: Blob) => URL.createObjectURL(blob)),
        catchError((err) => {
          // Only log warnings for 404s (missing files), errors for other issues
          if (err.status === 404) {
            console.warn(`Custom icon file not found for ${context} filename ${fileName} - using default icon`);
          } else {
            console.error(`Error downloading custom icon for ${context} filename ${fileName}:`, err);
          }
          return of(null);
        }),
      );
  }

  getBySearchRequest(searchRequest: {
    q: string;
    hitsPerPage?: number;
    page?: number;
    filter?: string;
    sort?: Array<string>;
  }): Observable<FeedItem[]> {
    const { q, hitsPerPage = 10, page = 1, filter, sort } = searchRequest;

    return this.searchPoiClient
      .indexesPoisSearchPost({
        q,
        hitsPerPage,
        page,
        filter,
        sort,
      })
      .pipe(
        take(1),
        map((response) => {
          const hits = response.hits ?? [];

          const cardComponent = this.config.poiCardComponent ?? EmptyFeedCardComponent;
          const forYouComponent = this.config.poiForYouComponent ?? EmptyFeedCardComponent;

          return hits.map((dto) => {
            const poi = mapPoiWithDistance(dto).poi;
            poi.name = this.contentFormatter.transform(poi.name, DomPurifyConfigType.title);
            return createFeedItem(poi, { cardComponent, forYouComponent });
          });
        }),
      );
  }

  uploadSingleImage(file: File): Observable<string | null> {
    return this.fileApiClient.filesPost(file).pipe(
      take(1),
      map((filename) => filename),
    );
  }

  getFeed(page: number, filterCriteria?: FeedFilterCriteria): Observable<FeedItem[]> {
    console.log('[DEBUG] getFeed called with:', { page, filterCriteria });
    // #region agent log
    try{const logData={location:'default-core.adapter.ts:179',message:'getFeed called',data:{page,filterCriteria:filterCriteria?{type:filterCriteria.type,sources:filterCriteria.sources,categoryIds:filterCriteria.categoryIds}:null},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch((e)=>console.error('Fetch error:',e));}catch(e){console.error('Log error:',e);}
    // #endregion
    if (
      (filterCriteria?.type && filterCriteria.type.length === 0) ||
      (filterCriteria?.sources && filterCriteria.sources.length === 0) ||
      (filterCriteria?.categoryIds && filterCriteria.categoryIds.length === 0)
    ) {
      // #region agent log
      try{const logData={location:'default-core.adapter.ts:184',message:'Early return - empty filter criteria',data:{typeEmpty:filterCriteria?.type?.length===0,sourcesEmpty:filterCriteria?.sources?.length===0,categoryIdsEmpty:filterCriteria?.categoryIds?.length===0},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch(()=>{});}catch(e){}
      // #endregion
      return of([]);
    }

    const typeFilter = buildTypeFilter(filterCriteria?.type);
    const sourcesFilter = buildSourcesFilter(filterCriteria?.sources);
    const categoryIdsFilter = buildCategoryIdsFilter(filterCriteria?.categoryIds);

    const baseFilters = [typeFilter, sourcesFilter, categoryIdsFilter];

    let finalFilter: string | undefined;
    if (filterCriteria?.today) {
      const todayFilter = this.buildTodayFilter();
      const baseCombinedFilter = combineFilters(baseFilters);

      if (baseCombinedFilter) {
        finalFilter = `(${baseCombinedFilter}) AND (${todayFilter})`;
      } else {
        finalFilter = todayFilter;
      }
    } else {
      finalFilter = combineFilters(baseFilters);
    }

    const searchRequestDto = {
      page,
      sort: ['publishedDate:desc'],
      filter: finalFilter ? finalFilter : undefined,
      hitsPerPage: 10,
    };

    // #region agent log
    try{const logData={location:'default-core.adapter.ts:210',message:'MeiliSearch query',data:{searchRequestDto},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch(()=>{});}catch(e){}
    // #endregion

    console.log('[DEBUG] Calling MeiliSearch with:', searchRequestDto);
    return this.feedApi.indexesFeedSearchPost(searchRequestDto).pipe(
      timeout(10000), // 10 second timeout
      take(1),
      map((response) => {
        console.log('[DEBUG] MeiliSearch response:', { totalHits: response.totalHits, hitsCount: response.hits?.length });
        // #region agent log
        try{const logData={location:'default-core.adapter.ts:216',message:'MeiliSearch response',data:{totalHits:response.totalHits,hitsCount:response.hits?.length||0,sampleHits:response.hits?.slice(0,2).map(h=>({id:h.id,type:h.type,source:h.source,categoryIds:h.categoryIds}))},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch(()=>{});}catch(e){}
        // #endregion
        const mappedItems = FeedItemMapper.mapFeedItems(response.hits ?? [], this.newsModuleInfo, this.eventModuleInfo);
        console.log('[DEBUG] Mapped feed items count:', mappedItems.length);
        // #region agent log
        try{const logData={location:'default-core.adapter.ts:235',message:'Mapped feed items',data:{mappedCount:mappedItems.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch(()=>{});}catch(e){}
        // #endregion
        return mappedItems;
      }),
      catchError((error) => {
        console.error('[DEBUG] MeiliSearch error:', error);
        // #region agent log
        try{const logData={location:'default-core.adapter.ts:error',message:'MeiliSearch error',data:{error:error?.message||String(error)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch((e)=>console.error('Fetch error:',e));}catch(e){console.error('Log error:',e);}
        // #endregion
        return of([]);
      }),
    );
  }

  private buildTodayFilter(): string {
    const todayRange = this.getTodayUnixRange();

    const eventsFilter = `startAtUnix >= ${todayRange.start} AND startAtUnix < ${todayRange.end}`;
    const newsFilter = `publishedDateUnix >= ${todayRange.start} AND publishedDateUnix < ${todayRange.end}`;

    return `(${eventsFilter}) OR (${newsFilter})`;
  }

  private getTodayUnixRange(): { start: number; end: number } {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    return {
      start: Math.floor(startOfDay.getTime() / 1000),
      end: Math.floor(endOfDay.getTime() / 1000),
    };
  }

  private updateIcons<T extends HasCustomIcon & Partial<MaybeGroupWithIcon>>(
    entity: T,
    context: string,
    cache?: Map<string, Observable<string | null>>,
  ): Observable<T> {
    const ops: Observable<unknown>[] = [];
    const defaultIcons = ['location_on'];

    const ownIconFile = entity.customIcon?.fileName;
    if (ownIconFile && !defaultIcons.includes(ownIconFile)) {
      ops.push(
        this.getCustomIconUrl(ownIconFile, context, cache).pipe(
          map((url) => {
            if (entity.customIcon) {
              entity.customIcon.fileName = url;
            }
          }),
        ),
      );
    }

    const groupIconFile = entity.groupCategory?.customIcon?.fileName;
    if (groupIconFile && !defaultIcons.includes(groupIconFile)) {
      ops.push(
        this.getCustomIconUrl(groupIconFile, `${context} (group)`, cache).pipe(
          map((url) => {
            if (entity.groupCategory?.customIcon) {
              entity.groupCategory.customIcon.fileName = url;
            }
          }),
        ),
      );
    }

    return ops.length ? forkJoin(ops).pipe(map(() => entity)) : of(entity);
  }
}

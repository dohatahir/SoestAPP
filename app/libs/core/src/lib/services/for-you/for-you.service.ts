import { inject, Injectable } from '@angular/core';
import { catchError, forkJoin, from, map, Observable, of, switchMap } from 'rxjs';
import { FeedItem } from '../../models/feed-item.model';
import { ModuleInfo } from '../../models/menu.model';
import { ModuleRegistryService } from '../module-registry/module-registry.service';
import { CoreAdapter } from '../../core.adapter';
import { FeedFilterCriteria } from '../../models/feed-filter-criteria.model';

@Injectable()
export class ForYouService {
  private readonly moduleRegistryService = inject(ModuleRegistryService);
  private readonly coreAdapter = inject(CoreAdapter);
  private readonly feedables: Observable<FeedItem[]>;
  private readonly feedablesUpcoming: Observable<FeedItem[]>;
  private readonly feedablesUnfiltered: Observable<FeedItem[]>;
  private readonly feedablesHighlighted: Observable<FeedItem[]>;
  private readonly feedablesLength$: Observable<number>;
  private readonly feedablesUpcomingLength$: Observable<number>;
  private readonly feedablesUnfilteredLength$: Observable<number>;

  private readonly moduleInfos: ModuleInfo[];

  constructor() {
    this.feedables = this.moduleRegistryService.getFeedables(0);
    this.feedablesUpcoming = this.moduleRegistryService.getFeedablesUpcoming(0);
    this.feedablesUnfiltered = this.moduleRegistryService.getFeedablesUnfiltered(0);
    this.feedablesHighlighted = this.moduleRegistryService.getHighlightedFeedables(0);
    this.feedablesLength$ = this.feedables.pipe(map((feedItems) => feedItems.length));
    this.feedablesUpcomingLength$ = this.feedablesUpcoming.pipe(
      map((feedItems) => feedItems.length),
    );
    this.feedablesUnfilteredLength$ = this.feedablesUnfiltered.pipe(
      map((feedItems) => feedItems.length),
    );
    this.moduleInfos = this.moduleRegistryService.getModuleInfos();
  }

  hasContent(): Observable<boolean> {
    return this.feedablesLength$.pipe(map((length) => length > 0));
  }

  hasContentUpcoming(): Observable<boolean> {
    return this.feedablesUpcomingLength$.pipe(map((length) => length > 0));
  }

  hasContentUnfiltered(): Observable<boolean> {
    return this.feedablesUnfilteredLength$.pipe(map((length) => length > 0));
  }

  getTodayFeedItems(page: number): Observable<FeedItem[]> {
    return this.moduleRegistryService.getAllModuleFullSettings().pipe(
      map((visibleModules) =>
        visibleModules.map((module) => ({
          type: module.feedItemType,
          sources: module.settings.sources,
          categoryIds: module.settings.categoryIds,
        })),
      ),
      switchMap((criteriaArray) => {
        const combinedCriteria = this.combineFilterCriteria(criteriaArray);

        return this.coreAdapter.getFeed(page, {
          ...combinedCriteria,
          today: true,
        });
      }),
    );
  }

  getFilteredFeedItems(page: number): Observable<FeedItem[]> {
    console.log('[DEBUG] ForYouService.getFilteredFeedItems called with page:', page);
    console.log('[DEBUG] moduleRegistryService exists:', !!this.moduleRegistryService);
    console.log('[DEBUG] coreAdapter exists:', !!this.coreAdapter);
    return this.moduleRegistryService.getAllModuleFullSettings().pipe(
      map((visibleModules) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'for-you.service.ts:72',message:'Module settings retrieved',data:{moduleCount:visibleModules.length,modules:visibleModules.map(m=>({type:m.feedItemType,sources:m.settings.sources,categoryIds:m.settings.categoryIds}))},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
        // #endregion
        return visibleModules.map((module) => ({
          type: module.feedItemType,
          sources: module.settings.sources,
          categoryIds: module.settings.categoryIds,
        }));
      }),
      switchMap((criteriaArray) => {
        try {
          // #region agent log
          try{const logData={location:'for-you.service.ts:82-enter',message:'switchMap entered',data:{criteriaArrayLength:criteriaArray?.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch(()=>{});}catch(e){console.error('Log error:',e);}
          // #endregion
          const combinedCriteria = this.combineFilterCriteria(criteriaArray);
          console.log('[DEBUG] Combined criteria:', combinedCriteria, 'page:', page);
          // #region agent log
          try{const logData={location:'for-you.service.ts:89',message:'Combined criteria',data:{combinedCriteria,page},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch((e)=>console.error('Fetch error:',e));}catch(e){console.error('Log error:',e);}
          // #endregion
          console.log('[DEBUG] About to call getFeed, coreAdapter exists:', !!this.coreAdapter);
          // #region agent log
          try{const logData={location:'for-you.service.ts:93',message:'About to call getFeed',data:{page,combinedCriteria,coreAdapterExists:!!this.coreAdapter},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch((e)=>console.error('Fetch error:',e));}catch(e){console.error('Log error:',e);}
          // #endregion
          const feedObservable = this.coreAdapter.getFeed(page, combinedCriteria);
          // #region agent log
          try{const logData={location:'for-you.service.ts:92',message:'getFeed observable created',data:{feedObservableExists:!!feedObservable},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch(()=>{});}catch(e){console.error('Log error:',e);}
          // #endregion
          return feedObservable.pipe(
            catchError((error) => {
              // #region agent log
              try{const logData={location:'for-you.service.ts:error',message:'getFeed error in switchMap',data:{error:error?.message||String(error)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch(()=>{});}catch(e){console.error('Log error:',e);}
              // #endregion
              return of([]);
            }),
          );
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          // #region agent log
          try{const logData={location:'for-you.service.ts:catch',message:'switchMap catch block',data:{error:errorMessage},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch(()=>{});}catch(e){console.error('Log error:',e);}
          // #endregion
          return of([]);
        }
      }),
    );
  }

  getHighlightedFeedItems(): Observable<FeedItem[]> {
    return this.feedablesHighlighted.pipe(
      switchMap((feedItems) => {
        if (feedItems.length === 0) {
          return of([]);
        }
        return of(feedItems);
      }),
    );
  }

  getFilteredFeedItemsUpcoming(
    page: number,
    startDate?: Date,
    endDate?: Date,
  ): Observable<FeedItem[]> {
    const threeMonthsFromNow = new Date();
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
    const cutoff = endDate ?? threeMonthsFromNow;

    return this.moduleRegistryService.getFeedablesUpcoming(page, startDate, endDate).pipe(
      switchMap((feedItems) => {
        if (feedItems.length === 0) return of([]);
        return this.filterAndSortUpcomingFeedItems(feedItems, cutoff);
      }),
    );
  }

  getUnfilteredFeedItems(page: number): Observable<FeedItem[]> {
    return this.coreAdapter.getFeed(page);
  }

  getPriorityFeedItems(): Observable<FeedItem[]> {
    return this.moduleRegistryService.getPriorityFeedables().pipe(
      switchMap((feedItems) => {
        if (feedItems.length === 0) {
          return of([]);
        }
        return forkJoin(
          feedItems.map((item, index) =>
            this.getSingleFeedItemVisibility(item).pipe(
              map((visibleItem) => (visibleItem ? { item: visibleItem, index } : null)),
            ),
          ),
        ).pipe(
          map((feedItemsWithIndex) =>
            feedItemsWithIndex.filter(
              (feedItemWithIndex): feedItemWithIndex is { item: FeedItem; index: number } =>
                feedItemWithIndex !== null,
            ),
          ),
          map((filteredItems) => filteredItems.map((feedItemWithIndex) => feedItemWithIndex.item)),
          map((mappedFeedItems) => this.sortFeedItemsByRelevancy(mappedFeedItems)),
        );
      }),
    );
  }

  getActivityFeedItems(page: number): Observable<FeedItem[]> {
    return this.moduleRegistryService.getFeedablesActivity(page).pipe(
      switchMap((feedItems) => {
        if (feedItems.length === 0) {
          return of([]);
        }
        return forkJoin(
          feedItems.map((item, index) =>
            this.getSingleFeedItemVisibility(item).pipe(
              map((visibleItem) => (visibleItem ? { item: visibleItem, index } : null)),
            ),
          ),
        ).pipe(
          map((feedItemsWithIndex) =>
            feedItemsWithIndex.filter(
              (feedItemWithIndex): feedItemWithIndex is { item: FeedItem; index: number } =>
                feedItemWithIndex !== null,
            ),
          ),
          map((filteredItems) => filteredItems.map((feedItemWithIndex) => feedItemWithIndex.item)),
          map((mappedFeedItems) => this.sortFeedItemsByRelevancy(mappedFeedItems)),
        );
      }),
    );
  }

  private filterAndSortUpcomingFeedItems(
    feedItems: FeedItem[],
    cutoffDate: Date,
  ): Observable<FeedItem[]> {
    return forkJoin(
      feedItems.map((item, index) => this.evaluateItemForUpcoming(item, index, cutoffDate)),
    ).pipe(
      map((items) =>
        items.filter((item): item is { item: FeedItem; index: number } => item !== null),
      ),
      map((items) => [...items].sort((a, b) => a.index - b.index).map((item) => item.item)),
    );
  }

  private evaluateItemForUpcoming(
    item: FeedItem,
    index: number,
    cutoffDate: Date,
  ): Observable<{
    item: FeedItem;
    index: number;
  } | null> {
    return this.getSingleFeedItemVisibility(item).pipe(
      map((visibleItem) => {
        if (visibleItem) {
          const itemDate = new Date(visibleItem.creationDate);
          if (itemDate <= cutoffDate) {
            return { item: visibleItem, index };
          }
        }
        return null;
      }),
    );
  }

  private sortFeedItemsByRelevancy(feedItems: FeedItem[]): FeedItem[] {
    return [...feedItems].sort((a, b) => b.relevancy - a.relevancy);
  }

  private getSingleFeedItemVisibility(item: FeedItem): Observable<FeedItem | null> {
    return from(
      this.moduleRegistryService.getValuesModuleVisibilitySettings(
        this.getMatchingModuleInfo(item),
      ),
    ).pipe(map((settingsValues) => (settingsValues.length > 0 && settingsValues[0] ? item : null)));
  }

  private getMatchingModuleInfo(item: FeedItem): ModuleInfo {
    return this.moduleRegistryService.getMatchingModuleInfo(
      this.moduleInfos,
      item.baseRoutePath,
    ) as ModuleInfo;
  }

  private combineFilterCriteria(criteriaArray: FeedFilterCriteria[]): FeedFilterCriteria {
    const combined: FeedFilterCriteria = {
      type: undefined,
      sources: [],
      categoryIds: [],
    };

    for (const criteria of criteriaArray) {
      combined.type = combined.type ?? criteria.type;
      combined.sources?.push(...(criteria.sources ?? []));
      combined.categoryIds?.push(...(criteria.categoryIds ?? []));
    }

    return combined;
  }
}

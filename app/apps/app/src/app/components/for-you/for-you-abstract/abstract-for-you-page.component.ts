import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject, combineLatest, firstValueFrom, map, Subscription, take } from 'rxjs';
import {
  ErrorHandlingService,
  FeedItem,
  FeedUpdateService,
  ForYouService,
} from '@sw-code/urbo-core';

@Component({
  template: '',
})
export abstract class AbstractForYouPageComponent implements OnInit {
  feedItemsToday: FeedItem[] = [];
  feedItemsNews: FeedItem[] = [];
  feedItemsOlder: FeedItem[] = [];
  activityFeedItems: FeedItem[] = [];
  feedItemsUpcomingEvents: FeedItem[] = [];
  highlightedFeedItems: FeedItem[] = [];
  priorityFeedItems: FeedItem[] = [];
  moreFeedItemsTodayAvailable = true;
  moreFeedItemsNewsAvailable = true;
  moreFeedItemsUpcomingEventsAvailable = true;
  loadingTodayFeedItems = true;
  loadingNewsFeedItems = true;
  loadingUpcomingEventsFeedItems = true;
  loadingOlderFeedItems = true;
  loadingUnfilteredFeedItems = false;
  hasFeedItems$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  displayConnectivityError = false;
  feedUpdateSubscription: Subscription = Subscription.EMPTY;
  feedItemsTodayInitialData = true;
  feedItemsNewInitialData = true;
  feedItemsUpcomingEventsInitialData = true;
  initialItemsCount = 5;
  protected destroyRef = inject(DestroyRef);
  protected forYouService = inject(ForYouService);
  protected feedUpdateService = inject(FeedUpdateService);
  protected errorHandlingService = inject(ErrorHandlingService);

  ngOnInit(): void {
    console.log('[DEBUG] AbstractForYouPageComponent ngOnInit called');
    console.log('[DEBUG] forYouService exists:', !!this.forYouService);
    void this.subscribeToFeedItems();
    this.subscribeToContentAvailability();
    this.setupFeedUpdateSubscription();
    void this.subscribeToUpcomingEventsFeedItems();
  }

  async subscribeToFeedItems(): Promise<void> {
    console.log('[DEBUG] subscribeToFeedItems called');
    try {
      // #region agent log
      try{const logData={location:'abstract-for-you-page.component.ts:50',message:'About to call Promise.all',timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch((e)=>console.error('Fetch error:',e));}catch(e){console.error('Log error:',e);}
      // #endregion
      const [todayFeedItems, feedItems, activityFeedItems, priorityFeedItems, highlightedFeedItems] =
        await Promise.all([
          firstValueFrom(this.forYouService.getTodayFeedItems(1).pipe(take(1))).catch((e) => {
            console.error('[DEBUG] getTodayFeedItems error:', e);
            return [];
          }),
          firstValueFrom(this.forYouService.getFilteredFeedItems(1).pipe(take(1))).catch((e: unknown) => {
            const errorMessage = e instanceof Error ? e.message : String(e);
            console.error('[DEBUG] getFilteredFeedItems error:', e);
            // #region agent log
            try{const logData={location:'abstract-for-you-page.component.ts:error',message:'getFilteredFeedItems error',data:{error:errorMessage},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch((fetchErr)=>console.error('Fetch error:',fetchErr));}catch(err){console.error('Log error:',err);}
            // #endregion
            return [];
          }),
          firstValueFrom(this.forYouService.getActivityFeedItems(0).pipe(take(1))).catch((e) => {
            console.error('[DEBUG] getActivityFeedItems error:', e);
            return [];
          }),
          firstValueFrom(this.forYouService.getPriorityFeedItems().pipe(take(1))).catch((e) => {
            console.error('[DEBUG] getPriorityFeedItems error:', e);
            return [];
          }),
          firstValueFrom(this.forYouService.getHighlightedFeedItems().pipe(take(1))).catch((e) => {
            console.error('[DEBUG] getHighlightedFeedItems error:', e);
            return [];
          }),
        ]);
      console.log('[DEBUG] Promise.all completed, feedItems count:', feedItems.length);
      // #region agent log
      try{const logData={location:'abstract-for-you-page.component.ts:75',message:'Feed items received',data:{todayCount:todayFeedItems.length,newsCount:feedItems.length,activityCount:activityFeedItems.length,priorityCount:priorityFeedItems.length,highlightedCount:highlightedFeedItems.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch((e)=>console.error('Fetch error:',e));}catch(e){console.error('Log error:',e);}
      // #endregion
    this.activityFeedItems = activityFeedItems;
    this.priorityFeedItems = priorityFeedItems;
    this.highlightedFeedItems = highlightedFeedItems;
    this.feedItemsToday = todayFeedItems;

    this.feedItemsTodayInitialData = this.moreFeedItemsTodayAvailable;

    this.feedItemsToday = todayFeedItems.slice(0, this.initialItemsCount);
    this.feedItemsNews = feedItems.slice(0, this.initialItemsCount);
    this.feedItemsOlder = feedItems.slice(this.initialItemsCount);
    this.moreFeedItemsNewsAvailable = feedItems.length > this.initialItemsCount;
    this.feedItemsNewInitialData = this.moreFeedItemsNewsAvailable;

      this.loadingNewsFeedItems = false;
      this.loadingTodayFeedItems = false;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('[DEBUG] subscribeToFeedItems error:', error);
      // #region agent log
      try{const logData={location:'abstract-for-you-page.component.ts:catch',message:'subscribeToFeedItems catch block',data:{error:errorMessage},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'};fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch((e)=>console.error('Fetch error:',e));}catch(e){console.error('Log error:',e);}
      // #endregion
      this.loadingNewsFeedItems = false;
      this.loadingTodayFeedItems = false;
    }
  }

  async subscribeToUpcomingEventsFeedItems(): Promise<void> {
    const feedItemsUpcomingEvents = await firstValueFrom(
      this.forYouService.getFilteredFeedItemsUpcoming(1).pipe(take(1)),
    );

    this.feedItemsUpcomingEvents = feedItemsUpcomingEvents.slice(0, this.initialItemsCount);

    this.moreFeedItemsUpcomingEventsAvailable =
      feedItemsUpcomingEvents.length > this.initialItemsCount;

    this.feedItemsUpcomingEventsInitialData = this.moreFeedItemsUpcomingEventsAvailable;
    this.loadingUpcomingEventsFeedItems = false;
  }

  subscribeToContentAvailability(): void {
    combineLatest([
      this.forYouService.hasContent(),
      this.forYouService.hasContentUpcoming(),
      this.forYouService.hasContentUnfiltered(),
    ])
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        map(
          ([hasContent, hasContentUpcoming, hasContentUnfiltered]) =>
            hasContent || hasContentUpcoming || hasContentUnfiltered,
        ),
      )
      .subscribe((hasContent) => {
        this.hasFeedItems$.next(hasContent);
      });

    this.errorHandlingService
      .hasErrorInAllModules()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((hasErrorInAllModules) => {
        this.displayConnectivityError = hasErrorInAllModules;
      });
  }

  private setupFeedUpdateSubscription(): void {
    this.feedUpdateSubscription = this.feedUpdateService
      .getFeedUpdatedListener()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        void this.subscribeToFeedItems();
        void this.subscribeToUpcomingEventsFeedItems();
      });
  }
}

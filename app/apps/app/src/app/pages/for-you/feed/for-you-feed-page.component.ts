import { Component, inject, OnInit } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  CondensedHeaderLayoutComponent,
  ConnectivityErrorCardComponent,
  FeedLoadingForYouSkeletonComponent,
  InfiniteScrollComponent,
  RefresherComponent,
  UpdateNotifierComponent,
  WentWrongErrorCardComponent,
} from '@sw-code/urbo-ui';
import { InfiniteScrollCustomEvent, IonCol, RefresherCustomEvent } from '@ionic/angular/standalone';
import { NgComponentOutlet } from '@angular/common';
import { AbstractForYouPageComponent } from '../../../components/for-you/for-you-abstract/abstract-for-you-page.component';
import { FeedCategory } from '../../../enums/feed-category';
import { ActivatedRoute } from '@angular/router';
import { take } from 'rxjs';
import { FeedFilter } from '@sw-code/urbo-core';
import { EventFeedFilterComponent } from '@sw-code/urbo-feature-events';

@Component({
  selector: 'app-for-you-feed',
  templateUrl: './for-you-feed-page.component.html',
  imports: [
    TranslocoDirective,
    CondensedHeaderLayoutComponent,
    RefresherComponent,
    ConnectivityErrorCardComponent,
    WentWrongErrorCardComponent,
    UpdateNotifierComponent,
    IonCol,
    NgComponentOutlet,
    FeedLoadingForYouSkeletonComponent,
    InfiniteScrollComponent,
    EventFeedFilterComponent,
  ],
})
export class ForYouFeedPageComponent extends AbstractForYouPageComponent implements OnInit {
  readonly feedCategory = FeedCategory;
  category = '';
  title = '';

  private newsPage = 2;
  private upcomingEventsPage = 2;
  private todayPage = 2;
  private startDate?: Date;
  private endDate?: Date;

  private readonly route = inject(ActivatedRoute);

  get shouldShowNewsInfiniteScroll() {
    return (
      this.category === FeedCategory.news &&
      this.feedItemsNews.length > 0 &&
      this.moreFeedItemsNewsAvailable &&
      !this.loadingNewsFeedItems
    );
  }

  get shouldShowUpcomingEventsInfiniteScroll() {
    return (
      this.category === this.feedCategory.upcomingEvents &&
      this.feedItemsUpcomingEvents.length > 0 &&
      this.moreFeedItemsUpcomingEventsAvailable &&
      !this.loadingUpcomingEventsFeedItems
    );
  }

  get shouldShowTodayInfiniteScroll() {
    return (
      this.category === this.feedCategory.today &&
      this.feedItemsToday.length > 0 &&
      this.moreFeedItemsTodayAvailable &&
      !this.loadingTodayFeedItems
    );
  }

  override ngOnInit() {
    this.initialItemsCount = 15;
    this.category = this.route.snapshot.paramMap.get('category') ?? '';
    super.ngOnInit();
  }

  refreshView(event: RefresherCustomEvent) {
    this.clearStates();
    this.loadInitialFeedItems(event);
  }

  handleLoadMore(event: InfiniteScrollCustomEvent) {
    switch (this.category) {
      case FeedCategory.news:
        this.loadMoreNewsFeedItems(event);
        break;
      case FeedCategory.upcomingEvents:
        this.loadMoreUpcomingEventsFeedItems(event);
        break;
      case FeedCategory.today:
        this.loadMoreTodayFeedItems(event);
        break;
      default:
        if (event?.target?.complete) {
          void event.target.complete();
        }
    }
  }

  onFilterChanged(feedFilter: FeedFilter) {
    this.startDate = feedFilter.period.startDate ?? undefined;
    this.endDate = feedFilter.period.endDate ?? undefined;

    this.feedItemsUpcomingEvents = [];
    this.upcomingEventsPage = 1;
    this.moreFeedItemsUpcomingEventsAvailable = true;
    this.loadingUpcomingEventsFeedItems = true;

    this.forYouService
      .getFilteredFeedItemsUpcoming(0, feedFilter.period.startDate, feedFilter.period.endDate)
      .pipe(take(1))
      .subscribe((feedItemsUpcomingEvents) => {
        this.feedItemsUpcomingEvents = (feedItemsUpcomingEvents ?? []).slice(
          0,
          this.initialItemsCount,
        );
        this.moreFeedItemsUpcomingEventsAvailable =
          (feedItemsUpcomingEvents?.length ?? 0) > this.initialItemsCount;
        this.loadingUpcomingEventsFeedItems = false;

        this.upcomingEventsPage = 2;
      });
  }

  private loadInitialFeedItems(event: RefresherCustomEvent) {
    switch (this.category) {
      case FeedCategory.news:
        this.loadNewsFeedItems(1, event);
        break;
      case FeedCategory.upcomingEvents:
        this.loadUpcomingEventsFeedItems(1, event);
        break;
      case FeedCategory.today:
        this.loadTodayFeedItems(1, event);
        break;
      default:
        void event.target.complete();
    }
  }

  protected loadMoreNewsFeedItems(event: InfiniteScrollCustomEvent) {
    this.loadingNewsFeedItems = true;
    this.forYouService
      .getFilteredFeedItems(this.newsPage)
      .pipe(take(1))
      .subscribe({
        next: (feedItems) => {
          void event.target.complete();

          this.feedItemsNews.push(...feedItems);
          this.newsPage++;
          this.moreFeedItemsNewsAvailable = feedItems && feedItems.length > 0;
          this.loadingNewsFeedItems = false;
        },
      });
  }

  private loadMoreUpcomingEventsFeedItems(event: InfiniteScrollCustomEvent) {
    this.loadingUpcomingEventsFeedItems = true;
    this.forYouService
      .getFilteredFeedItemsUpcoming(this.upcomingEventsPage, this.startDate, this.endDate)
      .pipe(take(1))
      .subscribe({
        next: (feedItemsUpcomingEvents) => {
          this.feedItemsUpcomingEvents.push(...feedItemsUpcomingEvents);
          this.upcomingEventsPage++;
          this.moreFeedItemsUpcomingEventsAvailable = !!feedItemsUpcomingEvents?.length;
          this.loadingUpcomingEventsFeedItems = false;
          void event.target.complete();
        },
      });
  }

  private loadMoreTodayFeedItems(event: InfiniteScrollCustomEvent) {
    if (this.loadingTodayFeedItems || !this.moreFeedItemsTodayAvailable) {
      void event.target.complete();
      return;
    }

    this.loadingTodayFeedItems = true;
    this.forYouService
      .getTodayFeedItems(this.todayPage)
      .pipe(take(1))
      .subscribe({
        next: (feedItemsToday) => {
          this.feedItemsToday.push(...feedItemsToday);
          this.todayPage++;
          this.moreFeedItemsTodayAvailable = feedItemsToday && feedItemsToday.length > 0;
          this.loadingTodayFeedItems = false;
          void event.target.complete();
        },
        error: (error) => {
          console.error('Error loading more today items:', error);
          this.moreFeedItemsTodayAvailable = false;
          this.loadingTodayFeedItems = false;
          void event.target.complete();
        },
      });
  }

  private loadTodayFeedItems(page: number, event: RefresherCustomEvent) {
    this.loadingTodayFeedItems = true;
    this.forYouService
      .getTodayFeedItems(page)
      .pipe(take(1))
      .subscribe({
        next: (feedItemsToday) => {
          this.feedItemsToday = feedItemsToday || [];
          this.moreFeedItemsTodayAvailable = feedItemsToday && feedItemsToday.length > 0;
          this.todayPage = 1;
          this.loadingTodayFeedItems = false;
          void event.target.complete();
        },
      });
  }

  private loadNewsFeedItems(page: number, event: RefresherCustomEvent) {
    this.loadingNewsFeedItems = true;
    this.forYouService
      .getFilteredFeedItems(page)
      .pipe(take(1))
      .subscribe({
        next: (feedItems) => {
          void event.target.complete();
          this.feedItemsNews = feedItems || [];
          this.moreFeedItemsNewsAvailable = feedItems && feedItems.length > 0;
          this.newsPage = 1;
          this.loadingNewsFeedItems = false;
        },
      });
  }

  private loadUpcomingEventsFeedItems(page: number, event: RefresherCustomEvent) {
    this.loadingUpcomingEventsFeedItems = true;
    this.forYouService
      .getFilteredFeedItemsUpcoming(page, this.startDate, this.endDate)
      .pipe(take(1))
      .subscribe({
        next: (feedItemsUpcomingEvents) => {
          void event.target.complete();
          this.feedItemsUpcomingEvents = feedItemsUpcomingEvents || [];
          this.moreFeedItemsUpcomingEventsAvailable = !!feedItemsUpcomingEvents?.length;
          this.upcomingEventsPage = 1;
          this.loadingUpcomingEventsFeedItems = false;
        },
      });
  }

  private clearStates() {
    this.newsPage = 1;
    this.upcomingEventsPage = 1;
    this.todayPage = 1;
    this.feedItemsToday = [];
    this.feedItemsNews = [];
    this.feedItemsUpcomingEvents = [];
    this.loadingTodayFeedItems = true;
    this.loadingNewsFeedItems = true;
    this.loadingUpcomingEventsFeedItems = true;
    this.moreFeedItemsNewsAvailable = true;
    this.moreFeedItemsUpcomingEventsAvailable = true;
    this.moreFeedItemsTodayAvailable = true;
  }
}

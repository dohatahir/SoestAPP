import {
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  Signal,
  ViewChildren,
  ViewContainerRef,
} from '@angular/core';
import { ActivatedRoute, Navigation, Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  ActionButtonBarComponent,
  CondensedHeaderLayoutComponent,
  ConnectivityErrorCardComponent,
  DetailsNotFoundErrorCardComponent,
  HeroImageComponent,
  LocalizedRelativeTimePipePipe,
  NewContentTextComponent,
  SkeletonFeedCardComponent,
  StripHtmlPipe,
} from '@sw-code/urbo-ui';
import { NgComponentOutlet } from '@angular/common';
import { NewsDetailsSkeletonComponent } from '../../components/news-details-skeleton/news-details-skeleton.component';
import {
  IonCol,
  IonGrid,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonLabel,
  IonRow,
} from '@ionic/angular/standalone';
import { NewsFeedItem } from '../../models/news-feed-item.model';
import { News } from '../../models/news.model';
import { BehaviorSubject, take } from 'rxjs';
import {
  BrowserService,
  ErrorType,
  ImageService,
  ModuleInfo,
  TitleService,
} from '@sw-code/urbo-core';
import { NewsService } from '../../services/news.service';
import { NewsShareService } from '../../services/share/news-share.service';
import { NEWS_MODULE_INFO } from '../../feature-news.module';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { InfiniteScrollCustomEvent } from '@ionic/angular';

@Component({
  selector: 'lib-details',
  templateUrl: './news-details-page.component.html',
  styleUrls: ['./news-details-page.component.scss'],
  imports: [
    TranslocoDirective,
    CondensedHeaderLayoutComponent,
    NewsDetailsSkeletonComponent,
    IonGrid,
    IonCol,
    IonLabel,
    ActionButtonBarComponent,
    ConnectivityErrorCardComponent,
    DetailsNotFoundErrorCardComponent,
    IonRow,
    NgComponentOutlet,
    SkeletonFeedCardComponent,
    NewContentTextComponent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    LocalizedRelativeTimePipePipe,
    StripHtmlPipe,
    HeroImageComponent,
  ],
})
export class NewsDetailsPageComponent implements OnInit {
  @ViewChildren('newsCard', { read: ViewContainerRef })
  containers!: ViewContainerRef[];
  feedItems: NewsFeedItem[] = [];
  currentPageIndex = 0;
  newsId: string | null = null;
  news?: News;
  errorModule = false;
  newsNotFound = false;
  hasFeedItems$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  hasFeedItems = true;
  moduleInfo!: ModuleInfo;
  feedLoadingComplete = false;
  moreContentAvailable = true;
  detailsLoadingComplete = true;
  excludedNews: string[] = [];
  private readonly route = inject(ActivatedRoute);
  private readonly newsService = inject(NewsService);
  private readonly imageService = inject(ImageService);
  private readonly browserService = inject(BrowserService);
  private readonly shareService = inject(NewsShareService);
  private readonly newsModuleInfo = inject<ModuleInfo>(NEWS_MODULE_INFO);
  private readonly destroyRef = inject(DestroyRef);
  private readonly titleService = inject(TitleService);
  private readonly router = inject(Router);
  protected readonly navigated = computed(() => this.router.currentNavigation());

  get pageTitleKey() {
    if (this.errorModule) {
      return 'ui.error-page-title.no_signal';
    } else if (this.newsNotFound) {
      return 'ui.error-page-title.not_found';
    } else {
      return '';
    }
  }

  ngOnInit(): void {
    this.subscribeToErrors();
    this.newsId = this.route.snapshot.paramMap.get('id');
    this.moduleInfo = this.newsModuleInfo;
    this.setExcludedNews();
    this.subscribeToFeedItem();
  }

  loadMoreFeedItems(event: InfiniteScrollCustomEvent) {
    if (!this.news || !this.moreContentAvailable) {
      void event.target.complete();
      return;
    }

    this.feedLoadingComplete = false;
    this.currentPageIndex++;

    this.newsService
      .getPaginatedFilteredFeed(
        this.currentPageIndex,
        this.newsNotFound ? [] : this.news.categoryIds,
        [],
        this.excludedNews,
      )
      .pipe(take(1))
      .subscribe((feedPage) => {
        const items = feedPage.content;

        if (items.length === 0) {
          this.moreContentAvailable = false;
          event.target.disabled = true;
        } else {
          this.feedItems.push(...items);
        }

        this.feedLoadingComplete = true;
        void event.target.complete();
      });
  }

  async shareNews() {
    if (this.news) {
      await this.shareService.shareNews(this.news);
    }
  }

  hasNewsUrl() {
    return this.news?.sourceUrl !== null;
  }

  async openNewsUrl() {
    if (this.news) {
      const url = this.news?.sourceUrl;
      if (url === null) {
        console.error(
          'this news article has no source link, but you are trying to open the source link',
        );
      } else {
        await this.browserService.openBrowser(url);
      }
    }
  }

  private subscribeToRelatedFeedItems(): void {
    this.newsService
      .getPaginatedFilteredFeed(
        this.currentPageIndex,
        this.newsNotFound ? [] : this.news?.categoryIds,
        [],
        this.excludedNews,
      )
      .pipe(take(1))
      .subscribe((feedPage) => {
        const items = feedPage.content;
        this.feedItems = items;
        this.moreContentAvailable = items.length > 0;
        this.feedLoadingComplete = true;
        this.checkHasContent();
      });
  }

  private subscribeToFeedItem(): void {
    if (this.newsId) {
      this.newsService
        .getById(this.newsId)
        .pipe(take(1))
        .subscribe({
          next: (news) => {
            this.news = news;
            this.updateTitle();
            this.excludedNews.push(this.news.id);
            this.handleNewsLoadComplete();
          },
          error: () => {
            this.handleNewsLoadComplete();
          },
        });
    }
  }

  thumbnail() {
    return this.imageService.thumbnailResource(this.news?.image);
  }

  image() {
    return this.imageService.highResResource(this.news?.image);
  }

  private handleNewsLoadComplete(): void {
    this.detailsLoadingComplete = false;
    this.subscribeToRelatedFeedItems();
  }

  private checkHasContent(): void {
    if (this.feedItems.length === 0) {
      this.hasFeedItems = false;
      this.hasFeedItems$.next(false);
    } else {
      this.hasFeedItems = true;
      this.hasFeedItems$.next(true);
    }
  }

  private updateTitle(): void {
    if (this.news) {
      this.titleService.setTitle(this.news.title);
    }
  }

  private subscribeToErrors(): void {
    this.newsService
      .getNewsModuleErrors()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((errorInfo) => {
        if (errorInfo.errorType === ErrorType.MODULE_API_ERROR) {
          this.errorModule = errorInfo.hasError;
        }
        if (errorInfo.errorType === ErrorType.DETAILS_API_ERROR && this.newsId === errorInfo.id) {
          if (errorInfo.hasError) {
            this.excludedNews = [];
          }
          this.newsNotFound = errorInfo.hasError;
        }
      });
  }

  private setExcludedNews() {
    const navigation: Signal<Navigation | null> = this.navigated;
    const state = navigation()?.extras.state;

    this.excludedNews = state?.['excludedNewsIds']
      ? Array.from(new Set(state['excludedNewsIds'].split(',')))
      : [];
  }
}

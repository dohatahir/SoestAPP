import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { NewsDetailsPageComponent } from './news-details-page.component';
import { NewsService } from '../../services/news.service';
import {
  BrowserService,
  DeviceService,
  ErrorType,
  ImageService,
  JsonParsingService,
  SettingsPersistenceService,
  StorageService,
  TitleService,
} from '@sw-code/urbo-core';
import { NewsShareService } from '../../services/share/news-share.service';
import { createNewsFeedItem, createNewsModuleInfo } from '../../shared/testing/news.test-utils';
import { NewsForYouCardComponent } from '../../components/news-for-you-card/news-for-you-card.component';
import { NEWS_MODULE_INFO } from '../../feature-news.module';
import { getTranslocoModule } from '../../../transloco-testing.module';

describe('DetailsPage', () => {
  let component: NewsDetailsPageComponent;
  let fixture: ComponentFixture<NewsDetailsPageComponent>;
  let mockActivatedRoute: any;
  let mockViewContainerRef: any;

  const mockNewsId = '12345';
  const mockImageUrl = 'https://example.com/image.jpg';
  const mockNewsItem = {
    title: 'Test News',
    date: new Date().toISOString(),
    text: 'Test News Text',
  };

  const mockFeedItems = [
    createNewsFeedItem({
      id: '1',
      moduleName: 'news',
      baseRoutePath: '/news',
      icon: 'newspaper',
      title: 'News 1',
      image: null,
      creationDate: new Date(),
      cardComponent: NewsForYouCardComponent,
      forYouComponent: NewsForYouCardComponent,
    }),
    createNewsFeedItem({
      id: '2',
      moduleName: 'news',
      baseRoutePath: '/news',
      icon: 'newspaper',
      title: 'News 2',
      image: null,
      creationDate: new Date(),
      cardComponent: NewsForYouCardComponent,
      forYouComponent: NewsForYouCardComponent,
    }),
  ];

  const mockShareService = {
    shareNews: vi.fn(),
  };

  const mockNewsService = {
    getById: vi.fn(),
    getFeed: vi.fn(),
    getNewsModuleErrors: vi.fn(),
    getPaginatedFilteredFeed: vi.fn(),
  };

  const mockImageService = {
    getThumbnailImageUrl: vi.fn(),
    getHighResImageUrl: vi.fn(),
    highResResource: vi.fn(function () {
      return { src: this.getHighResImageUrl() };
    }),
    thumbnailResource: vi.fn(function () {
      return { src: this.getThumbnailImageUrl() };
    }),
  };

  beforeEach(() => {
    const mockInstances = [];
    mockViewContainerRef = {
      createComponent: vi.fn(() => {
        const mockInstance = { feedItem: null };
        mockInstances.push(mockInstance);
        return { instance: mockInstance };
      }),
      clear: vi.fn(),
    };

    mockShareService.shareNews.mockResolvedValue(undefined);
    mockNewsService.getById.mockReturnValue(of(mockNewsItem));
    mockNewsService.getFeed.mockReturnValue(of(mockNewsItem));
    mockNewsService.getNewsModuleErrors.mockReturnValue(of());
    mockNewsService.getPaginatedFilteredFeed.mockReturnValue(of({ content: [], totalRecords: 0 }));
    mockImageService.getThumbnailImageUrl.mockReturnValue(mockImageUrl);
    mockImageService.getHighResImageUrl.mockReturnValue(mockImageUrl);

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: vi.fn().mockReturnValue(mockNewsId),
        },
      },
    };

    TestBed.configureTestingModule({
      providers: [
        BrowserService,
        DeviceService,
        SettingsPersistenceService,
        StorageService,
        JsonParsingService,
        TitleService,
        { provide: NewsService, useValue: mockNewsService },
        { provide: ImageService, useValue: mockImageService },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: NewsShareService, useValue: mockShareService },
        {
          provide: NEWS_MODULE_INFO,
          useValue: createNewsModuleInfo,
        },
      ],
      imports: [NewsDetailsPageComponent, getTranslocoModule()],
    });

    mockNewsService.getFeed.mockReturnValue(of(mockFeedItems));

    fixture = TestBed.createComponent(NewsDetailsPageComponent);
    component = fixture.componentInstance;
    component.containers = [mockViewContainerRef, mockViewContainerRef];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set news and imageUrl when newsId is present', () => {
      component.ngOnInit();
      expect(mockNewsService.getById).toHaveBeenCalledWith(mockNewsId);
      expect(component.image()?.src).toBe(mockImageUrl);
    });

    it('it should set hasFeedItems$ and  hasFeedItems to false when ngOnit is called and no feed items are returned', () => {
      mockNewsService.getPaginatedFilteredFeed.mockReturnValue(
        of({
          content: [],
          totalRecords: 0,
        }),
      );
      component.ngOnInit();
      expect(component.hasFeedItems$.getValue()).toBe(false);
      expect(component.hasFeedItems).toBe(false);
    });

    it('it should set hasFeedItems$ and  hasFeedItems to true when ngOnit is called and feed items are returned', () => {
      mockNewsService.getPaginatedFilteredFeed.mockReturnValue(
        of({
          content: [createNewsFeedItem({ id: '1' })],
          totalRecords: 1,
        }),
      );
      component.ngOnInit();
      expect(component.hasFeedItems$.getValue()).toBe(true);
      expect(component.hasFeedItems).toBe(true);
    });

    it('should set errorModule to true when Module API has error', () => {
      mockNewsService.getNewsModuleErrors.mockReturnValue(
        of({
          hasError: true,
          errorType: ErrorType.MODULE_API_ERROR,
        }),
      );
      component.ngOnInit();
      expect(component.errorModule).toBe(true);
    });

    it('should set errorModule to false when Module API has no error', () => {
      mockNewsService.getNewsModuleErrors.mockReturnValue(
        of({
          hasError: false,
          errorType: ErrorType.MODULE_API_ERROR,
        }),
      );
      component.ngOnInit();
      expect(component.errorModule).toBe(false);
    });

    it('should set errorDetails to true when Details API has error', () => {
      component.newsId = '1';
      mockNewsService.getNewsModuleErrors.mockReturnValue(
        of({
          hasError: true,
          errorType: ErrorType.DETAILS_API_ERROR,
          id: '1',
        }),
      );
      component.ngOnInit();
      expect(component.newsNotFound).toBe(true);
    });

    it('should set errorDetails to false when Details API has no error', () => {
      component.newsId = '1';
      mockNewsService.getNewsModuleErrors.mockReturnValue(
        of({
          hasError: false,
          errorType: ErrorType.DETAILS_API_ERROR,
          id: '1',
        }),
      );
      component.ngOnInit();
      expect(component.newsNotFound).toBe(false);
    });
  });

  describe('loadMoreFeedItems', () => {
    beforeEach(() => {
      component.news = mockNewsItem as any;
      component.moreContentAvailable = true;
    });

    it('it should update feed items on call', () => {
      mockNewsService.getPaginatedFilteredFeed.mockReturnValue(
        of({
          content: [
            createNewsFeedItem({ id: '1' }),
            createNewsFeedItem({ id: '2' }),
            createNewsFeedItem({ id: '3' }),
          ],
          totalRecords: 3,
        }),
      );
      component.currentPageIndex = 0;
      component.loadMoreFeedItems({ target: { complete: vi.fn() } });
      expect(component.feedItems.length).toBe(3);
      expect(component.feedItems[0].id).toBe('1');
    });

    it('it should call complete on event at the end of loadMoreFeedItems', () => {
      const complete = vi.fn();
      mockNewsService.getPaginatedFilteredFeed.mockReturnValue(
        of({
          content: [
            createNewsFeedItem({ id: '1' }),
            createNewsFeedItem({ id: '2' }),
            createNewsFeedItem({ id: '3' }),
          ],
          totalRecords: 3,
        }),
      );
      component.currentPageIndex = 0;
      component.loadMoreFeedItems({ target: { complete } });
      expect(complete).toHaveBeenCalled();
    });

    it('it should increment paginationPage on call', () => {
      mockNewsService.getPaginatedFilteredFeed.mockReturnValue(
        of({
          content: [
            createNewsFeedItem({ id: '1' }),
            createNewsFeedItem({ id: '2' }),
            createNewsFeedItem({ id: '3' }),
          ],
          totalRecords: 3,
        }),
      );
      component.currentPageIndex = 0;
      component.loadMoreFeedItems({ target: { complete: vi.fn() } });
      expect(component.currentPageIndex).toBe(1);
    });
  });

  describe('shareNews', () => {
    it('should call shareEvent with the correct parameters', async () => {
      await component.shareNews();

      expect(mockShareService.shareNews).toHaveBeenCalledWith(mockNewsItem);
    });
  });

  describe('HTML Rendering', () => {
    it('should render lib-news-details-skeleton when detailsLoadingComplete is true', () => {
      component.detailsLoadingComplete = true;
      fixture.detectChanges();
      const skeleton = fixture.nativeElement.querySelector('lib-news-details-skeleton');
      expect(skeleton).toBeTruthy();
    });

    it('should render ion-grid with news when detailsLoadingComplete is false', () => {
      component.detailsLoadingComplete = false;
      fixture.detectChanges();
      const grid = fixture.nativeElement.querySelector('ion-grid');
      expect(grid).toBeTruthy();
    });
  });
});

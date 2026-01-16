import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewsPageComponent } from './news-page.component';
import { MenuController } from '@ionic/angular/standalone';
import { StorageLoaderService } from '../services/storage-loader/storage-loader.service';
import {
  ConnectivityService,
  ErrorType,
  FeedUpdateService,
  UpdateService,
} from '@sw-code/urbo-core';
import { BehaviorSubject, of } from 'rxjs';
import { NewsService } from '../services/news.service';
import { createNewsFeedItem, createNewsModuleInfo } from '../shared/testing/news.test-utils';
import { NEWS_MODULE_INFO } from '../feature-news.module';
import { getTranslocoModule } from '../../transloco-testing.module';
import { ActivatedRoute } from '@angular/router';

describe('NewsPage', () => {
  let component: NewsPageComponent;
  let mockMenuController: any;
  let mockStorageLoaderService: any;
  let mockConnectivityService: any;
  let mockUpdateService: Partial<UpdateService>;
  let mockUpdateAvailableSubject: BehaviorSubject<boolean>;
  let fixture: ComponentFixture<NewsPageComponent>;
  let mockNewsService: any;

  beforeEach(() => {
    mockMenuController = {
      open: vi.fn(),
      close: vi.fn(),
    } as unknown as any;

    mockStorageLoaderService = {
      loadSettings: vi.fn(),
    } as unknown as any;

    mockConnectivityService = {
      checkOnlineStatus: vi.fn().mockReturnValue(Promise.resolve(true)),
    } as unknown as any;

    mockNewsService = {
      getPaginatedFilteredFeed: vi.fn().mockReturnValue(
        of({
          content: [
            createNewsFeedItem({ id: '1', title: 'Item 1' }),
            createNewsFeedItem({ id: '2', title: 'Item 2' }),
          ],
          totalRecords: 2,
        }),
      ),
      getNewsModuleErrors: vi
        .fn()
        .mockReturnValue(of({ hasError: true, errorType: ErrorType.MODULE_API_ERROR })),
      getSourceSettings: vi.fn().mockReturnValue(Promise.resolve(['source1', 'Source 1'])),
      getCategorySettings: vi.fn().mockReturnValue(Promise.resolve(['category1', 'Category 1'])),
    } as unknown as any;

    const mockActivatedRoute = {
      queryParamMap: of(),
      snapshot: {
        paramMap: { get: vi.fn().mockReturnValue('default-occurrence-id') },
      },
    };

    mockUpdateAvailableSubject = new BehaviorSubject<boolean>(false);

    mockUpdateService = {
      updateAvailable$: mockUpdateAvailableSubject.asObservable(),
    };

    TestBed.configureTestingModule({
      providers: [
        FeedUpdateService,
        { provide: NewsService, useValue: mockNewsService },
        { provide: MenuController, useValue: mockMenuController },
        { provide: StorageLoaderService, useValue: mockStorageLoaderService },
        { provide: UpdateService, useValue: mockUpdateService },
        { provide: ConnectivityService, useValue: mockConnectivityService },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        {
          provide: NEWS_MODULE_INFO,
          useFactory: () => createNewsModuleInfo,
        },
      ],
      imports: [NewsPageComponent, getTranslocoModule()],
    });

    fixture = TestBed.createComponent(NewsPageComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set feedItems when SourceSettings and CategorySettings are available', async () => {
      const expectedFeedItems = [
        createNewsFeedItem({ id: '1', title: 'Item 1' }),
        createNewsFeedItem({ id: '2', title: 'Item 2' }),
      ];

      await (component as any).subscribeToFeedItems();

      expect(component.feedItems.length).toBe(expectedFeedItems.length);
      expect(component.feedItems).toEqual(expect.arrayContaining(expectedFeedItems));
    });

    it('should set displayConnectivityError to true when ngOnit is called and no feed items are returned', () => {
      mockNewsService.getPaginatedFilteredFeed.mockReturnValue(
        of({
          content: [],
          totalRecords: 0,
        }),
      );
      component.ngOnInit();
      expect(component.displayConnectivityError).toBe(true);
    });

    it('should display connectivity error when there is no internet connection', async () => {
      mockConnectivityService.checkOnlineStatus.mockResolvedValue(false);

      component.ngOnInit();
      await fixture.whenStable();

      expect(component.displayConnectivityError).toBe(true);
    });
  });

  describe('loadMoreFeedItems', () => {
    it('should update feed items on call', () => {
      component.feedItems.pop();
      component.currentPageIndex = 0;
      component.loadMoreFeedItems({ target: { complete: vi.fn() } });
      expect(component.feedItems.length).toBe(2);
      expect(component.feedItems[0].id).toBe('1');
    });

    it(' should call complete on event at the end of loadMoreFeedItems', () => {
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

    it('should increment paginationPage on call', () => {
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
});

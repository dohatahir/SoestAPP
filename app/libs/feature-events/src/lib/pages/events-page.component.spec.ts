import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventsPageComponent } from './events-page.component';
import { EventService } from '../services/event.service';
import { MenuController } from '@ionic/angular/standalone';
import {
  ConnectivityService,
  ErrorType,
  FeedUpdateService,
  UpdateService,
} from '@sw-code/urbo-core';
import { BehaviorSubject, of } from 'rxjs';
import { createEventFeedItem } from '../shared/testing/events-test-utils';
import { getTranslocoModule } from '../../transloco-testing.module';
import { vi } from 'vitest';
import { ActivatedRoute } from '@angular/router';

describe('EventsPageComponent', () => {
  let component: EventsPageComponent;
  let fixture: ComponentFixture<EventsPageComponent>;

  const expectedFeedItems = [
    createEventFeedItem({ id: '1', title: 'Item 1' }),
    createEventFeedItem({ id: '2', title: 'Item 2' }),
  ];

  const getFeedMock = vi.fn().mockReturnValue(of(expectedFeedItems));
  const getEventsModuleErrorsMock = vi
    .fn()
    .mockReturnValue(of({ hasError: true, errorType: ErrorType.MODULE_API_ERROR }));
  const getFeedablesUpcomingMock = vi
    .fn()
    .mockReturnValue(of({ content: expectedFeedItems, totalRecords: 2 }));
  const getBookmarkedEventIdsMock = vi.fn().mockReturnValue(of(['1', '2']));
  const getCategorySettingsMock = vi.fn().mockResolvedValue(['category1', 'category2']);

  const mockEventService: Partial<EventService> = {
    getFeed: getFeedMock,
    getEventsModuleErrors: getEventsModuleErrorsMock,
    getFeedablesUpcoming: getFeedablesUpcomingMock,
    getBookmarkedEventIds: getBookmarkedEventIdsMock,
    getCategorySettings: getCategorySettingsMock,
  };

  const openMock = vi.fn();
  const closeMock = vi.fn();

  const mockMenuController: Partial<MenuController> = {
    open: openMock,
    close: closeMock,
  };

  const updateAvailable$ = new BehaviorSubject(false);

  const mockUpdateService: Partial<UpdateService> = {
    updateAvailable$: updateAvailable$.asObservable(),
  };

  const checkOnlineStatusMock = vi.fn().mockResolvedValue(true);

  const mockConnectivityService: Partial<ConnectivityService> = {
    checkOnlineStatus: checkOnlineStatusMock,
  };

  const mockActivatedRoute = {
    queryParamMap: of(),
    snapshot: {
      paramMap: { get: vi.fn().mockReturnValue('default-occurrence-id') },
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventsPageComponent, getTranslocoModule()],
      providers: [
        FeedUpdateService,
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: EventService, useValue: mockEventService },
        { provide: UpdateService, useValue: mockUpdateService },
        { provide: MenuController, useValue: mockMenuController },
        { provide: ConnectivityService, useValue: mockConnectivityService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EventsPageComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should populate feedItemsInterests when categories and connection are available', async () => {
      getEventsModuleErrorsMock.mockReturnValueOnce(
        of({ hasError: false, errorType: ErrorType.MODULE_API_ERROR }),
      );

      component.ngOnInit();
      await (component as any)['subscribeToFeedItems']();
      await fixture.whenStable();

      expect(component.feedItemsInterests).toHaveLength(expectedFeedItems.length);
      expect(component.feedItemsInterests).toEqual(expect.arrayContaining(expectedFeedItems));
      expect(component.displayConnectivityError).toBe(false);
    });

    it('should show connectivity error when no feed items are returned', async () => {
      getFeedablesUpcomingMock.mockReturnValueOnce(of({ content: [], totalRecords: 0 }));

      component.ngOnInit();
      await fixture.whenStable();

      expect(component.feedItemsInterests).toHaveLength(0);
      expect(component.displayConnectivityError).toBe(true);
    });

    it('should show connectivity error if offline', async () => {
      checkOnlineStatusMock.mockResolvedValueOnce(false);

      component.ngOnInit();
      await fixture.whenStable();

      expect(component.displayConnectivityError).toBe(true);
    });
  });

  describe('HTML rendering', () => {
    it('should render the main page title', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const title = compiled.querySelector('ion-title');
      expect(title?.textContent).toContain('Events');
    });
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import {
  BrowserService,
  DeviceService,
  ErrorHandlingService,
  ErrorType,
  FeedUpdateService,
  ImageService,
  MapsNavigationService,
  NavigationService,
  TitleService,
} from '@sw-code/urbo-core';
import { LocalizedFormatDistanceTimePipePipe, LocalizedWeekDayPipe } from '@sw-code/urbo-ui';
import { of } from 'rxjs';
import { Mock } from 'vitest';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { EVENTS_MODULE_INFO } from '../../feature-events.module';
import { TextFormattingPipe } from '../../pipes/text-formatting/text-formatting.pipe';
import { EventBookmarkService } from '../../services/bookmark/event-bookmark.service';
import { EventCalendarService } from '../../services/calendar/event-calendar.service';
import { EventService } from '../../services/event.service';
import { EventShareService } from '../../services/share/event-share.service';
import {
  createEvent,
  createEventFeedItem,
  createEventsModuleInfo,
} from '../../shared/testing/events-test-utils';
import { EventDetailsPageComponent } from './event-details-page.component';

describe('EventDetailsPageComponent', () => {
  let component: EventDetailsPageComponent;
  let fixture: ComponentFixture<EventDetailsPageComponent>;

  const mockEvent = createEvent();

  const mockEventService = {
    getById: vi.fn().mockReturnValue(of(mockEvent)),
    getFeedablesDateCreated: vi.fn().mockReturnValue(of({ content: [], totalRecords: 0 })),
    getFeedablesGrouped: vi.fn().mockReturnValue(of({ content: [], totalRecords: 0 })),
    subscribeEventsModuleErrors: vi.fn(),
    getEventsModuleErrors: vi.fn().mockReturnValue(of()),
  };

  const mockImageService = {
    getThumbnailImageUrl: vi.fn().mockReturnValue('https://example.com/image.jpg'),
    getHighResImageUrl: vi.fn().mockReturnValue('https://example.com/image.jpg'),
    highResResource: vi.fn(function () {
      return { src: this.getHighResImageUrl() };
    }),
    thumbnailResource: vi.fn(function () {
      return { src: this.getThumbnailImageUrl() };
    }),
  };

  const mockShareService = {
    shareEvent: vi.fn().mockResolvedValue(undefined),
  };

  const mockCalendarService = {
    createMultipleDayEvent: vi.fn().mockReturnValue(undefined),
    calendarSupported: vi.fn().mockReturnValue(true),
  };

  const mockBookmarkService = {
    isEventBookmarked: vi.fn(),
    addBookmark: vi.fn(),
    removeBookmark: vi.fn(),
  };

  const mockBrowserService = {
    openInExternalBrowser: vi.fn(),
    canOpenApp: vi.fn().mockResolvedValue(false),
    openBrowser: vi.fn(),
  };

  const mockDeviceService = {
    isWebPlatform: vi.fn(),
  };

  const mockActivatedRoute = {
    queryParamMap: of(),
    snapshot: {
      paramMap: { get: vi.fn().mockReturnValue('default-occurrence-id') },
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [EventDetailsPageComponent, TextFormattingPipe, getTranslocoModule()],
      providers: [
        LocalizedWeekDayPipe,
        LocalizedFormatDistanceTimePipePipe,
        FeedUpdateService,
        MapsNavigationService,
        NavigationService,
        TitleService,
        ErrorHandlingService,
        { provide: EventService, useValue: mockEventService },
        { provide: ImageService, useValue: mockImageService },
        { provide: EventShareService, useValue: mockShareService },
        { provide: EventCalendarService, useValue: mockCalendarService },
        { provide: EventBookmarkService, useValue: mockBookmarkService },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        {
          provide: EVENTS_MODULE_INFO,
          useFactory: () => createEventsModuleInfo,
        },
        { provide: DeviceService, useValue: mockDeviceService },
        { provide: BrowserService, useValue: mockBrowserService },
      ],
    });

    DeviceService.isNativePlatform = vi.fn();
    (DeviceService.isNativePlatform as Mock).mockReturnValue(false);

    DeviceService.isAndroid = vi.fn();
    (DeviceService.isAndroid as Mock).mockReturnValue(false);

    TestBed.overrideProvider(DeviceService, { useValue: mockDeviceService });
    TestBed.overrideProvider(BrowserService, { useValue: mockBrowserService });

    fixture = TestBed.createComponent(EventDetailsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set event and imageUrl', () => {
      component.ngOnInit();
      expect(mockEventService.getById).toHaveBeenCalledWith('default-occurrence-id');
      expect(component.image()?.src).toBe('https://example.com/image.jpg');
    });

    it('should correctly handle empty feed items', () => {
      mockEventService.getFeedablesGrouped.mockReturnValue(of({ content: [], totalRecords: 0 }));
      component.ngOnInit();
      expect(component.hasFeedItems$.value).toBe(false);
      expect(component.hasFeedItems).toBe(false);
    });

    it('should detect feed items when present', () => {
      mockEventService.getFeedablesGrouped.mockReturnValue(
        of({
          content: [createEventFeedItem({ id: '1' })],
          totalRecords: 1,
        }),
      );
      component.ngOnInit();
      expect(component.hasFeedItems$.value).toBe(true);
      expect(component.hasFeedItems).toBe(true);
    });

    it('should handle MODULE_API_ERROR', () => {
      mockEventService.getEventsModuleErrors.mockReturnValue(
        of({
          hasError: true,
          errorType: ErrorType.MODULE_API_ERROR,
        }),
      );
      component.ngOnInit();
      expect(component.errorModule).toBe(true);
    });

    it('should ignore MODULE_API_ERROR if not present', () => {
      mockEventService.getEventsModuleErrors.mockReturnValue(
        of({
          hasError: false,
          errorType: ErrorType.MODULE_API_ERROR,
        }),
      );
      component.ngOnInit();
      expect(component.errorModule).toBe(false);
    });

    it('should detect DETAILS_API_ERROR for matching ID', () => {
      component.eventId = '1';
      mockEventService.getEventsModuleErrors.mockReturnValue(
        of({
          hasError: true,
          errorType: ErrorType.DETAILS_API_ERROR,
          id: '1',
        }),
      );
      component.ngOnInit();
      expect(component.eventNotFound).toBe(true);
    });

    it('should ignore DETAILS_API_ERROR for non-matching ID', () => {
      component.eventId = '1';
      mockEventService.getEventsModuleErrors.mockReturnValue(
        of({
          hasError: false,
          errorType: ErrorType.DETAILS_API_ERROR,
          id: '1',
        }),
      );
      component.ngOnInit();
      expect(component.eventNotFound).toBe(false);
    });
  });

  describe('loadMoreFeedItems', () => {
    const mockItems = Array.from({ length: 3 }, (_, i) => createEventFeedItem({ id: `${i + 1}` }));

    it('should append items', () => {
      mockEventService.getFeedablesGrouped.mockReturnValue(
        of({ content: mockItems, totalRecords: 3 }),
      );
      component.loadMoreFeedItems({ target: { complete: vi.fn() } });
      expect(component.feedItems.length).toBe(4);
    });

    it('should call complete on target', () => {
      const complete = vi.fn();
      mockEventService.getFeedablesGrouped.mockReturnValue(
        of({ content: mockItems, totalRecords: 3 }),
      );
      component.loadMoreFeedItems({ target: { complete } });
      expect(complete).toHaveBeenCalled();
    });

    it('should increment currentPageIndex', () => {
      mockEventService.getFeedablesGrouped.mockReturnValue(
        of({ content: mockItems, totalRecords: 3 }),
      );
      component.loadMoreFeedItems({ target: { complete: vi.fn() } });
      expect(component.currentPageIndex).toBe(1);
    });
  });

  describe('Rendering', () => {
    it('should render skeleton if loading is complete', () => {
      component.detailsLoadingComplete = true;
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('lib-event-details-skeleton')).toBeTruthy();
    });

    it('should render ion-grid if not loading', () => {
      component.detailsLoadingComplete = false;
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('ion-grid')).toBeTruthy();
    });

    it('should show event address', () => {
      component.event = mockEvent;
      fixture.detectChanges();
      const address = fixture.nativeElement.querySelector('.location-address');
      expect(address.textContent).toContain('123 Default St, 12345 Default City.');
    });

    it('should fallback when city is missing', () => {
      component.event = createEvent();
      component.event.location = {
        locationName: '',
        city: undefined,
        postalCode: '12345',
        streetAddress: '123 Default St',
      };
      fixture.detectChanges();
      const address = fixture.nativeElement.querySelector('.location-address');
      expect(address.textContent).toContain('123 Default St, 12345.');
    });

    it('should render nothing if location is missing', () => {
      component.event = createEvent();
      component.event.location = undefined;
      fixture.detectChanges();
      const address = fixture.nativeElement.querySelector('.location-address');
      expect(address).toBeNull();
    });
  });

  describe('Sharing', () => {
    it('should share the event', async () => {
      await component.shareEvent();
      expect(mockShareService.shareEvent).toHaveBeenCalledWith(mockEvent);
    });
  });

  describe('Event duration', () => {
    it('should calculate days correctly', () => {
      expect(component.getEventDurationDays(new Date('2024-01-01'), new Date('2024-01-05'))).toBe(
        5,
      );
    });

    it('should return true if duration >= 24h', () => {
      const start = new Date('2024-02-17T10:00:00');
      const end = new Date('2024-02-18T10:00:00');
      expect(component.isEventDurationOneDayOrMore(start, end)).toBe(true);
    });

    it('should return false for < 24h', () => {
      const start = new Date('2024-02-17T10:00:00');
      const end = new Date('2024-02-17T22:00:00');
      expect(component.isEventDurationOneDayOrMore(start, end)).toBe(false);
    });

    it('should detect multi-day event as true', () => {
      const start = new Date('2024-02-17T10:00:00');
      const end = new Date('2024-02-20T10:00:00');
      expect(component.isEventDurationOneDayOrMore(start, end)).toBe(true);
    });
  });

  describe('getRelativeStartDays', () => {
    it('should compute correct relative start days', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const result = component.getRelativeStartDays(tomorrow.toISOString());
      expect(result).toBe(1);
    });
  });

  describe('navigateToLocation', () => {
    it('should open geo: URL on native', async () => {
      mockDeviceService.isWebPlatform.mockReturnValue(false);
      (DeviceService.isAndroid as Mock).mockReturnValue(true);
      component.event = { coordinates: { lat: '123', long: '456' } } as any;
      await component.navigateToLocation();
      expect(mockBrowserService.openBrowser).toHaveBeenCalledWith('geo:0,0?q=123,456');
    });
  });
});

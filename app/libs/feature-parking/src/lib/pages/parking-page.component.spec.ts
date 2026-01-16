import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParkingPageComponent } from './parking-page.component';
import { ParkingAreaCategory, ParkingWithDistance } from '../models/parking.model';
import { EMPTY, firstValueFrom, of, Subject } from 'rxjs';
import { mockCategorizedParkingData$ } from '../shared/testing/parking-test-utils';
import {
  BrowserService,
  CORE_MODULE_CONFIG,
  DeviceService,
  FeedUpdateService,
  GeolocationService,
  ImageService,
  MapNavigationService,
  MapsNavigationService,
  NavService,
  PageType,
  SimplifiedPermissionState,
  StorageService,
} from '@sw-code/urbo-core';
import { getTranslocoModule } from '../../transloco-testing.module';
import { ParkingService } from '../services/parking.service';
import { PARKING_CONFIG } from '../parking-tokens';
import { ModalController, NavController } from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';
import { Mock } from 'vitest';

const parkingServiceMock = {
  categorizedParkingData$: mockCategorizedParkingData$,
  loadAndCategorizeParkingData: vi.fn(),
};

describe('ParkingPage', () => {
  let component: ParkingPageComponent;
  let fixture: ComponentFixture<ParkingPageComponent>;
  let mockGeolocationService: Partial<GeolocationService>;
  let mockMapNavigationService: any;
  let mockMapsNavigationService: any;
  let mockNavService: Partial<NavService>;
  let mockModalController: Partial<ModalController>;
  let mockFeedUpdateService: Partial<FeedUpdateService>;
  let mockRouter: Partial<Router>;
  let mockNavController: Partial<NavController>;
  let feedUpdateSubject: Subject<void>;

  beforeEach(() => {
    mockGeolocationService = {
      permissionState$: of(SimplifiedPermissionState.granted),
      requestPermissions: vi.fn().mockResolvedValue(undefined),
    };

    feedUpdateSubject = new Subject<void>();
    mockFeedUpdateService = {
      getFeedUpdatedListener: vi.fn().mockReturnValue(feedUpdateSubject.asObservable()),
    };

    mockMapNavigationService = {
      setIsOnCategoryListPage: vi.fn(),
      setUpdateMap: vi.fn(),
      setModuleUpdateCategoryName: vi.fn(),
      popPageList$: EMPTY,
      isOnCategoryListPage$: of(false),
      isOnCategoryDetailsPage$: of(false),
    };

    mockMapsNavigationService = {
      navigateToLocation: vi.fn().mockResolvedValue(undefined),
    };

    mockNavService = {
      pushPage: vi.fn().mockResolvedValue(undefined),
    };

    mockModalController = {
      create: vi.fn().mockResolvedValue({ present: vi.fn(), onWillDismiss: vi.fn() }),
      dismiss: vi.fn().mockResolvedValue(undefined),
      getTop: vi.fn().mockResolvedValue(null),
    };

    mockRouter = {
      navigate: vi.fn(),
    };

    mockNavController = {
      navigateForward: vi.fn(),
      navigateRoot: vi.fn(),
      navigateBack: vi.fn(),
    };

    const mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: vi.fn().mockReturnValue(null),
        },
        queryParams: {},
      },
    };

    TestBed.configureTestingModule({
      imports: [ParkingPageComponent, getTranslocoModule()],
      providers: [
        ImageService,
        BrowserService,
        { provide: CORE_MODULE_CONFIG, useValue: {} },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: ModalController, useValue: mockModalController },
        { provide: ParkingService, useValue: parkingServiceMock },
        { provide: GeolocationService, useValue: mockGeolocationService },
        { provide: MapNavigationService, useValue: mockMapNavigationService },
        { provide: MapsNavigationService, useValue: mockMapsNavigationService },
        { provide: NavService, useValue: mockNavService },
        { provide: FeedUpdateService, useValue: mockFeedUpdateService },
        { provide: Router, useValue: mockRouter },
        { provide: NavController, useValue: mockNavController },
        { provide: DeviceService, useValue: {} },
        { provide: PARKING_CONFIG, useValue: { initialMapModalComponent: 'TestComponent' } },
        {
          provide: StorageService,
          useValue: {
            getString: vi.fn(),
            getObject: vi.fn(),
            getKeys: vi.fn(),
            set: vi.fn(),
            remove: vi.fn(),
          },
        },
      ],
    });

    DeviceService.isNativePlatform = vi.fn();
    (DeviceService.isNativePlatform as Mock).mockReturnValue(false);

    fixture = TestBed.createComponent(ParkingPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('lifecycle hooks', () => {
    it('should initialize component properties in ngOnInit', async () => {
      await component.ngOnInit();

      expect(parkingServiceMock.loadAndCategorizeParkingData).toHaveBeenCalled();
      expect(mockMapNavigationService.setModuleUpdateCategoryName).toHaveBeenCalledWith(
        'featureParking.module_name',
      );
    });

    it('should set isOnCategoryListPage to true in ionViewWillEnter', async () => {
      component.ionViewWillEnter();

      await fixture.whenStable();

      expect(mockMapNavigationService.setIsOnCategoryListPage).toHaveBeenCalledWith(true);
    });
  });

  describe('component methods', () => {
    it('should refresh parking data when doRefresh is called', async () => {
      const mockEvent = { detail: { complete: vi.fn() } } as unknown as CustomEvent<{
        complete: () => void;
      }>;
      await component.doRefresh(mockEvent);

      expect(parkingServiceMock.loadAndCategorizeParkingData).toHaveBeenCalled();
      expect(mockEvent.detail.complete).toHaveBeenCalled();
    });

    it('should handle doRefresh without event', async () => {
      await component.doRefresh();
      expect(parkingServiceMock.loadAndCategorizeParkingData).toHaveBeenCalled();
    });

    it('should navigate back when pop is called', async () => {
      await component.pop();

      expect(mockMapNavigationService.setIsOnCategoryListPage).toHaveBeenCalledWith(false);
      expect(mockMapNavigationService.setUpdateMap).toHaveBeenCalledWith(
        '',
        '',
        [PageType.filterList],
        PageType.filterList,
        'featureParking.module_name',
        false,
      );
      expect(mockMapNavigationService.setModuleUpdateCategoryName).toHaveBeenCalledWith(undefined);
      expect(mockNavService.pushPage).toHaveBeenCalledWith(
        'TestComponent',
        { categories: component.categories },
        { animated: true, direction: 'back' },
      );
    });

    it('should navigate to map when navigateToMap is called', async () => {
      await component.navigateToMap();

      expect(mockMapNavigationService.setUpdateMap).toHaveBeenCalledWith(
        'parking',
        '',
        [PageType.poiList],
        PageType.poiList,
        'Parking',
        false,
      );
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/map']);
    });
  });

  describe('getParkingAreasByCategory', () => {
    let parkingDataMap: Map<ParkingAreaCategory, ParkingWithDistance[]>;

    beforeEach(async () => {
      const result = await firstValueFrom(mockCategorizedParkingData$);
      parkingDataMap = result.data;
    });

    it('should return favorite parking areas', () => {
      const favorites = component.getParkingAreasByCategory('favorite', parkingDataMap);
      expect(favorites.length).toBe(1);
      expect(favorites[0].area.id).toBe('fav1');
    });

    it('should return close parking areas', () => {
      const close = component.getParkingAreasByCategory('close', parkingDataMap);
      expect(close.length).toBe(1);
      expect(close[0].area.id).toBe('close1');
    });

    it('should return free parking areas', () => {
      const free = component.getParkingAreasByCategory('free', parkingDataMap);
      expect(free.length).toBe(1);
      expect(free[0].area.id).toBe('free1');
    });

    it('should return empty array for non-existent category', () => {
      const nonExistent = component.getParkingAreasByCategory(
        'non-existent' as ParkingAreaCategory,
        parkingDataMap,
      );
      expect(nonExistent).toEqual([]);
    });

    it('should handle empty data map', () => {
      const emptyMap = new Map<ParkingAreaCategory, ParkingWithDistance[]>();
      const result = component.getParkingAreasByCategory('favorite', emptyMap);
      expect(result).toEqual([]);
    });
  });

  describe('fromMap property behavior', () => {
    it('should update map when fromMap is true', async () => {
      mockMapNavigationService.setIsOnCategoryListPage.mockClear();
      mockMapNavigationService.setUpdateMap.mockClear();

      component.fromMap = true;
      component.categoryId = 'test-category';
      component.title = 'Test Title';

      await component.ngOnInit();

      expect(mockMapNavigationService.setIsOnCategoryListPage).toHaveBeenCalledWith(true);
      expect(mockMapNavigationService.setUpdateMap).toHaveBeenCalledWith(
        'test-category',
        '',
        [PageType.poiList],
        PageType.poiList,
        'featureParking.module_name',
        false,
      );
    });

    it('should not update map when fromMap is false', async () => {
      mockMapNavigationService.setIsOnCategoryListPage.mockClear();
      mockMapNavigationService.setUpdateMap.mockClear();

      component.fromMap = false;

      await component.ngOnInit();

      expect(mockMapNavigationService.setIsOnCategoryListPage).not.toHaveBeenCalledWith(true);
      expect(mockMapNavigationService.setUpdateMap).not.toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        [PageType.poiList],
        PageType.poiList,
        expect.any(String),
      );
    });

    it('should render different template when fromMap is true', () => {
      component.fromMap = true;
      fixture.detectChanges();

      const modalHeader = fixture.nativeElement.querySelector('lib-custom-modal-header');
      expect(modalHeader).toBeTruthy();
    });

    it('should render different template when fromMap is false', () => {
      component.fromMap = false;
      fixture.detectChanges();

      const condensedHeaderLayout = fixture.nativeElement.querySelector(
        'lib-condensed-header-layout',
      );
      expect(condensedHeaderLayout).toBeTruthy();
    });
  });

  describe('UI elements', () => {
    describe('notification card', () => {
      it('should not render app-notification-card when permissionState is granted', () => {
        (DeviceService.isNativePlatform as Mock).mockReturnValueOnce(true);
        fixture.detectChanges();

        const notificationCard = fixture.nativeElement.querySelector('lib-notification-card');
        expect(notificationCard).toBeFalsy();
      });

      it('should render app-notification-card when permissionState is denied and on native platform', async () => {
        fixture = TestBed.createComponent(ParkingPageComponent);
        component = fixture.componentInstance;

        mockGeolocationService.permissionState$ = of(SimplifiedPermissionState.denied);
        (DeviceService.isNativePlatform as Mock).mockReturnValue(true);

        fixture.detectChanges();

        await fixture.whenStable();

        fixture.detectChanges();

        const notificationCard = fixture.nativeElement.querySelector('lib-notification-card');
        expect(notificationCard).toBeTruthy();
      });

      it('should not render app-notification-card when not on native platform', async () => {
        (DeviceService.isNativePlatform as Mock).mockReturnValueOnce(false);
        mockGeolocationService.permissionState$ = of(SimplifiedPermissionState.denied);
        fixture.detectChanges();

        await fixture.whenStable();

        fixture.detectChanges();

        const notificationCard = fixture.nativeElement.querySelector('lib-notification-card');
        expect(notificationCard).toBeFalsy();
      });
    });

    describe('parking categories', () => {
      it('should render parking categories with items', () => {
        fixture.detectChanges();

        const contentTitles = fixture.nativeElement.querySelectorAll('.content-title');
        expect(contentTitles.length).toBeGreaterThan(0);
      });

      it('should render parking cards for each parking area', () => {
        fixture.detectChanges();

        const parkingCards = fixture.nativeElement.querySelectorAll('lib-parking-card');
        expect(parkingCards.length).toBeGreaterThan(0);
      });
    });

    describe('connectivity error', () => {
      it('should show connectivity error card when displayConnectivityError is true', () => {
        component.displayConnectivityError = true;
        fixture.detectChanges();

        const errorCard = fixture.nativeElement.querySelector(
          'lib-connectivity-error-handling-card',
        );
        expect(errorCard).toBeTruthy();
      });
    });
  });

  describe('service interactions', () => {
    it('should load parking data when permission state changes to granted', async () => {
      parkingServiceMock.loadAndCategorizeParkingData.mockClear();

      const permissionStateSubject = new Subject<SimplifiedPermissionState>();
      mockGeolocationService.permissionState$ = permissionStateSubject.asObservable();

      await component.ngOnInit();

      permissionStateSubject.next(SimplifiedPermissionState.granted);

      expect(parkingServiceMock.loadAndCategorizeParkingData).toHaveBeenCalled();
    });

    it('should refresh data when feed update is triggered', async () => {
      parkingServiceMock.loadAndCategorizeParkingData.mockClear();

      await component.ngOnInit();

      feedUpdateSubject.next();

      expect(parkingServiceMock.loadAndCategorizeParkingData).toHaveBeenCalled();
    });
  });
});

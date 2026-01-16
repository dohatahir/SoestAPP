import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NearbyRecyclingSectionComponent } from './nearby-recycling-section.component';
import {
  BrowserService,
  DeviceService,
  GeolocationService,
  MapNavigationService,
  MapsNavigationService,
  PageType,
  PoiCategory,
  PoiWithDistance,
  SimplifiedPermissionState,
  TranslationService,
} from '@sw-code/urbo-core';
import { WasteService } from '../../services/waste.service';
import { of, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { Platform } from '@ionic/angular/standalone';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { Language } from '@sw-code/urbo-search-api';

describe('NearbyRecyclingSectionComponent', () => {
  let component: NearbyRecyclingSectionComponent;
  let fixture: ComponentFixture<NearbyRecyclingSectionComponent>;
  let mockGeolocationService: any;
  let mockDeviceService: any;
  let mockWasteService: any;
  let mockMapNavigationService: any;
  let mockRouter: any;
  let mockPlatform: any;

  const wasteCategory = new PoiCategory(
    '26bad60f-445b-40f4-b5da-addc877247d8',
    [{ value: 'Waste', language: Language.En }],
    undefined,
    undefined,
    undefined,
  );

  const mockRecyclingPois: PoiWithDistance[] = [
    {
      poi: {
        id: '1',
        name: 'Recycling Point 1',
        location: {
          coordinates: {
            latitude: 40.416775,
            longitude: -3.70379,
          },
        },
        categories: [wasteCategory],
        contactPoint: {
          email: '',
          phone: '',
          contactPerson: '',
        },
        dateModified: new Date().toISOString(),
        url: '',
      },
      distance: 100,
    },
    {
      poi: {
        id: '2',
        name: 'Recycling Point 2',
        location: {
          coordinates: {
            latitude: 40.417,
            longitude: -3.704,
          },
        },
        categories: [wasteCategory],
        contactPoint: {
          email: '',
          phone: '',
          contactPerson: '',
        },
        dateModified: new Date().toISOString(),
        url: '',
      },
      distance: 200,
    },
  ];

  beforeEach(() => {
    mockGeolocationService = {
      permissionState$: of(SimplifiedPermissionState.granted),
      initializePermissionStatus: vi.fn().mockResolvedValue(undefined),
      requestPermissions: vi.fn().mockResolvedValue(undefined),
    };

    mockDeviceService = {
      isNativePlatform: vi.fn().mockReturnValue(true),
    };

    mockWasteService = {
      getWasteRecyclingPoisWithDistance: vi.fn().mockReturnValue(of(mockRecyclingPois)),
    };

    mockMapNavigationService = {
      setUpdateMap: vi.fn(),
    };

    mockRouter = {
      navigate: vi.fn().mockResolvedValue(true),
    };

    mockPlatform = {
      resume: {
        subscribe: vi.fn().mockImplementation((callback) => {
          callback();
          return { unsubscribe: vi.fn() };
        }),
      },
    };

    TestBed.configureTestingModule({
      imports: [NearbyRecyclingSectionComponent, getTranslocoModule()],
      providers: [
        TranslationService,
        MapsNavigationService,
        BrowserService,
        { provide: GeolocationService, useValue: mockGeolocationService },
        { provide: DeviceService, useValue: mockDeviceService },
        { provide: WasteService, useValue: mockWasteService },
        { provide: MapNavigationService, useValue: mockMapNavigationService },
        { provide: Router, useValue: mockRouter },
        { provide: Platform, useValue: mockPlatform },
      ],
    });

    fixture = TestBed.createComponent(NearbyRecyclingSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('initialization', () => {
    it('should setup permission state subscription on init', () => {
      vi.spyOn(component as any, 'setupPermissionStateSubscription');
      component.ngOnInit();
      expect((component as any).setupPermissionStateSubscription).toHaveBeenCalled();
    });
  });

  describe('permission state subscription', () => {
    it('should fetch waste recycling POIs when permission is granted', () => {
      vi.spyOn(component as any, 'fetchWasteRecyclingPois');
      mockGeolocationService.permissionState$ = of(SimplifiedPermissionState.granted);

      (component as any).setupPermissionStateSubscription();

      expect((component as any).fetchWasteRecyclingPois).toHaveBeenCalled();
    });

    it('should not fetch waste recycling POIs when permission is denied', () => {
      vi.spyOn(component as any, 'fetchWasteRecyclingPois');
      mockGeolocationService.permissionState$ = of(SimplifiedPermissionState.denied);

      (component as any).setupPermissionStateSubscription();

      expect((component as any).fetchWasteRecyclingPois).not.toHaveBeenCalled();
    });
  });

  describe('fetchWasteRecyclingPois', () => {
    it('should fetch recycling POIs', () => {
      component.loadingRecyclingPois = false;
      component.recyclingPois = [];

      (component as any).fetchWasteRecyclingPois();

      expect(mockWasteService.getWasteRecyclingPoisWithDistance).toHaveBeenCalled();
      expect(component.recyclingPois).toEqual(mockRecyclingPois);
    });

    it('should handle error when fetching recycling POIs fails', () => {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      mockWasteService.getWasteRecyclingPoisWithDistance.mockReturnValue(
        throwError(() => new Error('Test error')),
      );

      (component as any).fetchWasteRecyclingPois();

      mockWasteService.getWasteRecyclingPoisWithDistance().subscribe({
        error: () => {
          expect(consoleErrorSpy).toHaveBeenCalledWith(
            'Failed to load waste container',
            expect.any(Error),
          );
        },
      });
    });
  });

  describe('navigateToMap', () => {
    it('should set map update and navigate to map', async () => {
      const wasteCategoryId = '26bad60f-445b-40f4-b5da-addc877247d8';
      const categoryName = 'Waste';

      await component.navigateToMap();

      expect(mockMapNavigationService.setUpdateMap).toHaveBeenCalledWith(
        wasteCategoryId,
        '',
        [PageType.poiList],
        PageType.poiList,
        categoryName,
        false,
      );
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/map']);
    });
  });

  describe('permission button', () => {
    it('should request permissions when permission button is clicked', async () => {
      const button = component.permissionButton[0];
      await button.onSelect();
      expect(mockGeolocationService.requestPermissions).toHaveBeenCalled();
    });
  });
});

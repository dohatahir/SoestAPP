import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PoiListPageComponent } from './poi-list-page.component';
import {
  CORE_MODULE_CONFIG,
  DeviceService,
  GeolocationService,
  JsonParsingService,
  MAP_STYLE_URL,
  MapService,
  NavService,
  Poi,
  PoiService,
  SettingsPersistenceService,
  SimplifiedPermissionState,
  StorageService,
  TitleService,
} from '@sw-code/urbo-core';
import { of, throwError } from 'rxjs';
import { getTranslocoModule } from '../../../../test/transloco-testing.module';
import { ActivatedRoute } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { ModalController } from '@ionic/angular/standalone';

describe('PoiListPage', () => {
  let component: PoiListPageComponent;
  let fixture: ComponentFixture<PoiListPageComponent>;

  const mockGeolocationService = {
    permissionState$: of(SimplifiedPermissionState.granted),
    currentLocation$: of({ lat: 0, long: 0 }),
    getCurrentLocation: vi.fn().mockResolvedValue({ lat: 0, long: 0 }),
  };

  const mockModalController = {
    create: vi.fn().mockResolvedValue({ present: vi.fn(), onWillDismiss: vi.fn() }),
  };

  beforeEach(() => {
    void TestBed.configureTestingModule({
      imports: [PoiListPageComponent, getTranslocoModule()],
      providers: [
        StorageService,
        MapService,
        SettingsPersistenceService,
        DeviceService,
        MapService,
        JsonParsingService,
        TitleService,
        NavService,
        {
          provide: CORE_MODULE_CONFIG,
          useValue: {
            ...environment,
            poiCardComponent: {} as any,
            poiForYouComponent: {} as any,
          },
        },
        { provide: MAP_STYLE_URL, useValue: 'www.map-style-url.com' },
        { provide: PoiService, useValue: mockPoiService },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: GeolocationService, useValue: mockGeolocationService },
        { provide: ModalController, useValue: mockModalController },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PoiListPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load POIs on init if permission granted', async () => {
    const poisWithDistance = [
      {
        poi: {
          id: '1',
          name: 'Test POI',
          dateModified: new Date().toString(),
          categories: [],
          location: {
            street: 'Test Street',
          },
        } as unknown as Poi,
        distance: 100,
      },
    ];
    mockPoiService.getPoisWithDistance.mockReturnValue(of(poisWithDistance));

    await component.ngOnInit();
    fixture.detectChanges();

    expect(mockPoiService.getPoisWithDistance).toHaveBeenCalledWith(['123'], {
      lat: 0,
      long: 0,
    });

    const expectedPoiFeedItems = poisWithDistance.map((poiWithDistance) =>
      Poi.createFeedItem(poiWithDistance, {
        cardComponent: {} as any,
        forYouComponent: {} as any,
      }),
    );

    expect(component.poiFeedItems).toEqual(expectedPoiFeedItems);
  });

  it('should handle error when loading POIs fails', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(vi.fn());

    mockPoiService.getPoisWithDistance.mockImplementation(() => {
      return throwError(() => new Error('Failed to load'));
    });

    await component.ngOnInit();
    fixture.detectChanges();

    expect(consoleSpy).toHaveBeenCalledWith('Failed to load POIs with distance', expect.any(Error));
  });
});

const mockPoiService = {
  getPoisWithDistance: vi.fn().mockReturnValue(of()),
};

const mockActivatedRoute = {
  paramMap: of(new Map([['category-id', '123']])),
};

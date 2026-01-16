import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { MapDetailsPageComponent } from './map-details-page.component';
import {
  BrowserService,
  ImageService,
  MapShareService,
  MapsNavigationService,
  NavService,
  Poi,
  PoiContactPoint,
  PoiLocation,
  PoiService,
  PoiWithDistance,
  TitleService,
  TranslationService,
} from '@sw-code/urbo-core';
import { getTranslocoModule } from '../../../../test/transloco-testing.module';
import { ModalController } from '@ionic/angular/standalone';

describe('MapDetailsPage', () => {
  let component: MapDetailsPageComponent;
  let fixture: ComponentFixture<MapDetailsPageComponent>;

  const poi = new Poi({
    id: 'id',
    name: 'name',
    description: '',
    images: [],
    url: 'https://example.com',
    location: new PoiLocation({ latitude: 0, longitude: 0 }),
    contactPoint: new PoiContactPoint('email', 'phone', 'contactPerson'),
    dateModified: new Date().toISOString(),
    categories: [],
    modulePath: 'modulePath',
  });

  const poiWithDistance = new PoiWithDistance(poi);

  const mockModalController = {
    create: vi.fn().mockResolvedValue({ present: vi.fn(), onWillDismiss: vi.fn() }),
  };

  const mockImageService = {
    getImageUrl: vi.fn().mockReturnValue('http://localhost/sample-image-url'),
  };

  const mockMapShareService = {
    sharePoiLink: vi.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MapDetailsPageComponent, getTranslocoModule()],
      providers: [
        TranslationService,
        TitleService,
        NavService,
        { provide: ModalController, useValue: mockModalController },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: PoiService, useValue: mockPoiService },
        { provide: MapsNavigationService, useValue: mockMapsNavigationService },
        { provide: MapShareService, useValue: mockMapShareService },
        { provide: ImageService, useValue: mockImageService },
        { provide: BrowserService, useValue: mockBrowserService },
      ],
    });

    fixture = TestBed.createComponent(MapDetailsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.poiWithDistance = poiWithDistance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load POI details on init', () => {
    const testPoi = new Poi({
      id: '123',
      name: 'Test POI',
      description: '',
      images: [],
      url: '',
      location: new PoiLocation({ latitude: 0, longitude: 0 }),
      contactPoint: new PoiContactPoint('', '', ''),
      dateModified: new Date().toISOString(),
      categories: [],
    });
    const testPoiWithDistance = new PoiWithDistance(testPoi);
    mockPoiService.getPoiById.mockReturnValue(of(testPoiWithDistance));

    component.ngOnInit();

    expect(mockPoiService.getPoiById).toHaveBeenCalledWith('123');
    expect(component.poiWithDistance).toEqual(testPoiWithDistance);
  });

  it('should navigate to location', async () => {
    await component.navigateToLocation();

    expect(mockMapsNavigationService.navigateToLocation).toHaveBeenCalledWith(0, 0);
  });

  it('should open POI URL when available', () => {
    component.openPoiUrl();

    expect(mockBrowserService.openBrowser).toHaveBeenCalledWith('https://example.com');
  });

  it('should return empty string when there are no categories', () => {
    const emptyPoi = new Poi({
      id: 'empty',
      name: 'empty',
      description: '',
      images: [],
      url: '',
      location: new PoiLocation({ latitude: 0, longitude: 0 }),
      contactPoint: new PoiContactPoint('', '', ''),
      dateModified: new Date().toISOString(),
      categories: [],
    });
    component.poiWithDistance = new PoiWithDistance(emptyPoi);

    const categoryNames = component.getLocalizedCategoryNames();

    expect(categoryNames).toEqual('');
  });

  const mockActivatedRoute = {
    paramMap: of(new Map([['id', '123']])),
  };

  const mockPoiService = {
    getPoiById: vi.fn().mockReturnValue(of(poiWithDistance)),
  };

  const mockMapsNavigationService = {
    navigateToLocation: vi.fn().mockImplementation(() => Promise.resolve()),
  };

  const mockBrowserService = {
    openInExternalBrowser: vi.fn(),
    openBrowser: vi.fn(),
  };
});

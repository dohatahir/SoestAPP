import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WasteBinCardComponent } from './waste-bin-card.component';
import { WasteService } from '../../services/waste.service';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { advanceTo, clear } from 'jest-date-mock';
import { ImageService, NavigationService } from '@sw-code/urbo-core';
import { WasteTypeValues } from '../../models/waste-type.values';

describe('WasteBinCardComponent', () => {
  let component: WasteBinCardComponent;
  let fixture: ComponentFixture<WasteBinCardComponent>;
  let mockWasteService: ReturnType<typeof createMockWasteService>;

  const createMockWasteService = () => ({
    localizedDistanceUntilNextPickup: vi.fn(),
  });

  beforeEach(() => {
    mockWasteService = createMockWasteService();

    TestBed.configureTestingModule({
      imports: [WasteBinCardComponent, getTranslocoModule()],
      providers: [
        { provide: WasteService, useValue: mockWasteService },
        {
          provide: ImageService,
          useValue: {
            getImageUrl: vi.fn().mockReturnValue('http://mocked/image.jpg'),
          },
        },
        {
          provide: NavigationService,
          useValue: {
            navigateToFeedItemDetails: vi.fn(),
          },
        },
      ],
    });

    fixture = TestBed.createComponent(WasteBinCardComponent);
    component = fixture.componentInstance;

    component.wasteDate = {
      id: '1',
      date: '2023-07-05',
      wasteType: WasteTypeValues.Biowaste,
    };

    fixture.detectChanges();
  });

  afterEach(() => {
    vi.clearAllMocks();
    clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('isCollectionTomorrow', () => {
    it('should return true when wasteDate.date is tomorrow', () => {
      advanceTo(new Date('2023-07-04T12:00:00'));
      expect(component.isCollectionTomorrow).toBe(true);
    });

    it('should return false when wasteDate.date is not tomorrow', () => {
      advanceTo(new Date('2023-07-05T12:00:00'));
      expect(component.isCollectionTomorrow).toBe(false);
    });
  });
});

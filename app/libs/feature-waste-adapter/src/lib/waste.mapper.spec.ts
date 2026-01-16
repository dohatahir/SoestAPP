import { TestBed } from '@angular/core/testing';
import { WasteMapper } from './waste.mapper';
import {
  Waste,
  WASTE_BIN_CARD_COMPONENT,
  WASTE_MODULE_INFO,
  WasteUpcoming,
} from '@sw-code/urbo-feature-waste';
import { FeedItemLayoutType, ModuleCategory, ModuleInfo } from '@sw-code/urbo-core';
import { UpcomingWasteProjection, WasteDateDTO } from '@sw-code/urbo-backend-api';
import { IndexesWasteCollectionLocationsSearchPost200Response } from '@sw-code/urbo-search-api';

class DummyCardComponent {}

describe('WasteMapper', () => {
  let mapper: WasteMapper;
  const mockModuleInfo: ModuleInfo = {
    id: 'waste',
    name: 'feature_waste.module_name',
    category: ModuleCategory.main,
    icon: 'auto_delete',
    baseRoutingPath: '/waste',
    defaultVisibility: true,
    settingsPageAvailable: true,
    isAboutAppItself: false,
    relevancy: 1,
    forYouRelevant: true,
    showInCategoriesPage: true,
    orderInCategory: 2,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        WasteMapper,
        { provide: WASTE_MODULE_INFO, useValue: mockModuleInfo },
        { provide: WASTE_BIN_CARD_COMPONENT, useValue: DummyCardComponent },
      ],
    });

    mapper = TestBed.inject(WasteMapper);
  });

  it('mapToWasteUpcoming should normalize types and group dates by type', () => {
    const input: UpcomingWasteProjection = {
      allUpcomingDates: [
        { id: 'a1', date: '2025-11-01', wasteType: 'RESIDUAL_WASTE_14DAILY' } as WasteDateDTO,
        { id: 'a2', date: '2025-11-02', wasteType: 'WASTEPAPER' } as WasteDateDTO,
      ],
      upcomingDatesByType: {
        RESIDUAL_WASTE_14DAILY: [
          { id: 'u1', date: '2025-11-01', wasteType: 'RESIDUAL_WASTE_14DAILY' } as WasteDateDTO,
          { id: 'u2', date: '2025-11-15', wasteType: 'RESIDUAL_WASTE_14DAILY' } as WasteDateDTO,
        ],
        BIOWASTE: [{ id: 'b1', date: '2025-11-03', wasteType: 'BIOWASTE' } as WasteDateDTO],
      },
    } as unknown as UpcomingWasteProjection;

    const result: WasteUpcoming = mapper.mapToWasteUpcoming(input);

    // allUpcomingDates should be normalized
    expect(result.allUpcomingDates[0].wasteType).toBe('RESIDUAL_WASTE');
    expect(result.allUpcomingDates[1].wasteType).toBe('WASTEPAPER');

    // upcomingDatesByType should be grouped using normalized keys
    expect(result.upcomingDatesByType?.RESIDUAL_WASTE?.length).toBe(2);
    expect(result.upcomingDatesByType?.RESIDUAL_WASTE?.[0].wasteType).toBe('RESIDUAL_WASTE');

    expect(result.upcomingDatesByType?.BIOWASTE?.length).toBe(1);
    expect(result.upcomingDatesByType?.BIOWASTE?.[0].wasteType).toBe('BIOWASTE');
  });

  it('mapToWasteArray should map hits and normalize waste types', () => {
    const response: IndexesWasteCollectionLocationsSearchPost200Response = {
      hits: [
        {
          id: 'loc-1',
          city: 'City',
          street: 'Main Street',
          wasteDates: [
            { id: 'd1', date: '2025-11-01', wasteType: 'RESIDUAL_WASTE_14DAILY' } as WasteDateDTO,
            { id: 'd2', date: '2025-11-02', wasteType: 'WASTEPAPER' } as WasteDateDTO,
          ],
        } as any,
      ],
    } as any;

    const mapped: Waste[] = mapper.mapToWasteArray(response);

    expect(mapped.length).toBe(1);
    expect(mapped[0].id).toBe('loc-1');
    expect(mapped[0].city).toBe('City');
    expect(mapped[0].street).toBe('Main Street');
    expect(mapped[0].wasteDates[0].wasteType).toBe('RESIDUAL_WASTE');
    expect(mapped[0].wasteDates[1].wasteType).toBe('WASTEPAPER');
  });

  it('mapToFeedItemArray should create feed items using injected module info and nextCollectionDate', () => {
    const todayWaste: UpcomingWasteProjection = {
      allUpcomingDates: [
        { id: 't1', date: '2025-11-01', wasteType: 'RESIDUAL_WASTE_14DAILY' } as WasteDateDTO,
        { id: 't2', date: '2025-11-01', wasteType: 'WASTEPAPER' } as WasteDateDTO,
      ],
    } as any;

    const wasteUpcoming: WasteUpcoming = {
      allUpcomingDates: [],
      upcomingDatesByType: {
        RESIDUAL_WASTE: [
          { id: 'r0', date: '2025-11-01', wasteType: 'RESIDUAL_WASTE' },
          { id: 'r1', date: '2025-11-08', wasteType: 'RESIDUAL_WASTE' },
        ],
        WASTEPAPER: [
          { id: 'w0', date: '2025-11-02', wasteType: 'WASTEPAPER' },
          { id: 'w1', date: '2025-11-09', wasteType: 'WASTEPAPER' },
        ],
        YELLOW_BAG: [],
        DIAPER_WASTE: [],
        BIOWASTE: [],
        CHRISTMAS_TREE: [],
        RESIDUAL_WASTE_4WEEKLY: [],
        RESIDUAL_WASTE_14DAILY: [],
      },
    };

    const feedItems = mapper.mapToFeedItemArray(todayWaste, wasteUpcoming);

    expect(feedItems.length).toBe(2);

    // First item comes from RESIDUAL_WASTE_14DAILY, normalized to RESIDUAL_WASTE
    const first = feedItems[0];
    expect(first.moduleId).toBe(mockModuleInfo.id);
    expect(first.baseRoutePath).toBe(mockModuleInfo.baseRoutingPath);
    expect(first.icon).toBe(mockModuleInfo.icon);
    expect(first.cardComponent).toBe(DummyCardComponent);
    expect(first.layoutType).toBe(FeedItemLayoutType.card);
    expect(first.moduleName).toBe('feature_waste.module_name_singular');
    expect(first.pluralModuleName).toBe('feature_waste.module_name');
    expect(first.title).toBe('');
    expect(first.creationDate instanceof Date).toBe(true);

    // nextCollectionDate uses index 1 per implementation
    expect(first.nextCollectionDate).toBe('2025-11-08');

    // Second item for WASTEPAPER
    const second = feedItems[1];
    expect(second.wasteDate.wasteType).toBe('WASTEPAPER');
    expect(second.nextCollectionDate).toBe('2025-11-09');
  });

  it('getNextCollectionDate should return the correct date or empty string if not found', () => {
    const wasteUpcoming: WasteUpcoming = {
      allUpcomingDates: [],
      upcomingDatesByType: {
        RESIDUAL_WASTE: [
          { id: 'r0', date: '2025-11-01', wasteType: 'RESIDUAL_WASTE' },
          { id: 'r1', date: '2025-11-08', wasteType: 'RESIDUAL_WASTE' },
        ],
        WASTEPAPER: [{ id: 'w0', date: '2025-11-02', wasteType: 'WASTEPAPER' }],
        YELLOW_BAG: [],
        DIAPER_WASTE: [],
        BIOWASTE: [],
        CHRISTMAS_TREE: [],
        RESIDUAL_WASTE_4WEEKLY: [],
        RESIDUAL_WASTE_14DAILY: [],
      },
    };

    // Normalization from RESIDUAL_WASTE_14DAILY -> RESIDUAL_WASTE
    const nextResidual = mapper.getNextCollectionDate(wasteUpcoming, 'RESIDUAL_WASTE_14DAILY', 1);
    expect(nextResidual).toBe('2025-11-08');

    // Index out of range -> empty string
    const notFound = mapper.getNextCollectionDate(wasteUpcoming, 'WASTEPAPER', 5);
    expect(notFound).toBe('');
  });
});

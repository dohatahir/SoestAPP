import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WastePageComponent } from './waste-page.component';
import { WasteService } from '../services/waste.service';
import { WasteStorageLoaderService } from '../services/storage-loader/waste-storage-loader.service';
import { WasteReminderService } from '../services/reminder/waste-reminder.service';
import { MenuController } from '@ionic/angular/standalone';
import { of } from 'rxjs';
import { createUpcomingWaste, createWasteModuleInfo } from '../shared/testing/waste-test-utils';
import {
  AlertService,
  BrowserService,
  DeviceService,
  ErrorType,
  FeedUpdateService,
  JsonParsingService,
  SettingsPersistenceService,
  StorageService,
} from '@sw-code/urbo-core';
import { WASTE_MODULE_INFO } from '../feature-waste.module';
import { getTranslocoModule } from '../../transloco-testing.module';
import { ActivatedRoute } from '@angular/router';

describe('WastePageComponent', () => {
  let fixture: ComponentFixture<WastePageComponent>;
  let component: WastePageComponent;

  const mockWasteService = {
    getUpcomingWasteCollections: vi.fn().mockReturnValue(of(createUpcomingWaste())),
    getWasteModuleErrors: vi
      .fn()
      .mockReturnValue(of({ hasError: true, errorType: ErrorType.MODULE_API_ERROR })),
    loadCollectionArea: vi.fn().mockReturnValue(of('default-collection-area')),
    getDefaultWasteTypes: vi.fn(),
    loadDefaultWasteTypes: vi.fn(),
    getDefaultWasteTypesForIndividualAgreement: vi.fn(),
    getDefaultWasteTypesForStandardAgreement: vi.fn(),
    formatDays: vi.fn(),
  };

  const mockWasteStorageLoaderService = {
    saveCollectionArea: vi.fn(),
    getSettings: vi.fn().mockResolvedValue({}),
  };

  const mockWasteReminderService = {
    updateReminders: vi.fn(),
  };

  const mockMenuController = {
    open: vi.fn(),
    close: vi.fn(),
  };

  const mockActivatedRoute = {
    snapshot: {
      paramMap: {
        get: vi.fn().mockReturnValue(''),
      },
      queryParams: { title: 'test-title' },
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [WastePageComponent, getTranslocoModule()],
      providers: [
        StorageService,
        SettingsPersistenceService,
        DeviceService,
        FeedUpdateService,
        JsonParsingService,
        AlertService,
        BrowserService,
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: WasteService, useValue: mockWasteService },
        {
          provide: WasteStorageLoaderService,
          useValue: mockWasteStorageLoaderService,
        },
        { provide: WasteReminderService, useValue: mockWasteReminderService },
        { provide: MenuController, useValue: mockMenuController },
        { provide: WASTE_MODULE_INFO, useValue: createWasteModuleInfo },
      ],
    });

    fixture = TestBed.createComponent(WastePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set collectionAreaId from service and fetch waste data', async () => {
      component.ngOnInit();
      await fixture.whenStable();

      expect(mockWasteService.loadCollectionArea).toHaveBeenCalled();
      expect(component.collectionAreaId).toBe('default-collection-area');
      expect(component.nextWasteCollection).toEqual(createUpcomingWaste());
    });

    it('should fetch upcoming waste collection data', async () => {
      component.collectionAreaId = 'default-collection-area';

      component.ngOnInit();
      await fixture.whenStable();

      expect(mockWasteService.getUpcomingWasteCollections).toHaveBeenCalledWith(
        'default-collection-area',
        expect.any(Array),
        expect.any(String),
        expect.any(String),
      );
      expect(component.nextWasteCollection).toEqual(createUpcomingWaste());
    });
  });
});

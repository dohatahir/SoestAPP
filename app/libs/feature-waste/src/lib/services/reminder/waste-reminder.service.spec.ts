import { TestBed } from '@angular/core/testing';
import { WasteReminderService } from './waste-reminder.service';
import { WasteService } from '../waste.service';
import { WasteStorageLoaderService } from '../storage-loader/waste-storage-loader.service';
import { NotificationService, StorageKeyType } from '@sw-code/urbo-core';
import { LocalizedFormatDatePipe, LocalizedFormatDistanceTimePipePipe } from '@sw-code/urbo-ui';
import {
  createUpcomingWaste,
  createWasteUserSettings,
} from '../../shared/testing/waste-test-utils';
import { of } from 'rxjs';
import { getTranslocoModule } from '../../../transloco-testing.module';

describe('WasteReminderService', () => {
  let service: WasteReminderService;

  const mockWasteService = {
    getUpcomingWasteCollections: vi.fn(),
    getNextCollectionDate: vi.fn(),
    localizedDistanceUntilNextPickup: vi.fn(),
  };

  const mockWasteStorageLoaderService = {
    saveWasteSettings: vi.fn(),
    saveNotificationData: vi.fn(),
    getSettingsWasteData: vi.fn(),
    removeSettings: vi.fn(),
  };

  const mockNotificationService = {
    cancelNotificationsByGroup: vi.fn(),
    scheduleNotification: vi.fn(),
    cancelAllNotifications: vi.fn(),
  };

  const mockLocalizedFormatDatePipe = {
    transform: vi.fn().mockReturnValue('Friday'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [getTranslocoModule()],
      providers: [
        WasteReminderService,
        { provide: WasteService, useValue: mockWasteService },
        {
          provide: WasteStorageLoaderService,
          useValue: mockWasteStorageLoaderService,
        },
        { provide: NotificationService, useValue: mockNotificationService },
        {
          provide: LocalizedFormatDatePipe,
          useValue: mockLocalizedFormatDatePipe,
        },
        LocalizedFormatDistanceTimePipePipe,
      ],
    });

    service = TestBed.inject(WasteReminderService);
    vi.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('updateReminders', () => {
    it('should not update reminders when no changes in settings or data', async () => {
      const sameSettings = createWasteUserSettings({ status: true });
      const sameData = createUpcomingWaste();

      mockWasteStorageLoaderService.getSettingsWasteData.mockImplementation(async (key) => {
        if (key === StorageKeyType.NOTIFICATION) return sameSettings;
        if (key === StorageKeyType.NOTIFICATION_DATA) return sameData;
        throw new Error('Invalid key');
      });

      mockWasteService.getUpcomingWasteCollections.mockReturnValue(of(sameData));

      await service.updateReminders(sameSettings);

      expect(mockNotificationService.scheduleNotification).not.toHaveBeenCalled();
    });

    it('should cancel existing reminders when updating is necessary', async () => {
      mockWasteService.getUpcomingWasteCollections.mockReturnValue(of(createUpcomingWaste()));

      mockWasteStorageLoaderService.getSettingsWasteData.mockResolvedValue(
        createWasteUserSettings(),
      );

      await service.updateReminders(createWasteUserSettings({ status: true }));

      expect(mockWasteService.getUpcomingWasteCollections).toHaveBeenCalled();
      expect(mockNotificationService.cancelAllNotifications).toHaveBeenCalled();
    });
  });
});

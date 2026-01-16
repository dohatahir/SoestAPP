import { TestBed } from '@angular/core/testing';
import { createModuleInfo } from '../../test/shared/test.util';
import { JsonParsingService } from '../json/json-parsing.service';
import { ModuleCategory, ModuleInfo } from '../../models/menu.model';
import { SettingsPersistenceService } from './settings-persistence-service';
import { StorageKeyType } from '../../enums/storage-key.type';
import { StorageService } from '../storage/storage.service';

describe('SettingsPersistenceService', () => {
  let service: SettingsPersistenceService;
  const storageServiceMock = {
    set: vi.fn(),
    getString: vi.fn(),
    remove: vi.fn(),
    generateStorageKey: vi.fn().mockReturnValue('sourceNeuigkeitenStorageKey'),
    getKeys: vi.fn(),
    getObject: vi.fn(),
  };

  const jsonParsingServiceMock: Partial<JsonParsingService> = {
    parseJson: vi.fn().mockResolvedValue({ key1: true, key2: false }),
    stringifyJson: vi.fn().mockReturnValue('{"key1":true,"key2":false}'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SettingsPersistenceService,
        { provide: StorageService, useValue: storageServiceMock },
        { provide: JsonParsingService, useValue: jsonParsingServiceMock },
      ],
    });

    service = TestBed.inject(SettingsPersistenceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('saveSettings', () => {
    it('serialises and stores the settings under the generated key', async () => {
      const moduleInfo: ModuleInfo = createModuleInfo({
        id: 'news',
        name: 'Neuigkeiten',
        category: ModuleCategory.information,
        icon: 'campaign',
        baseRoutingPath: '/news',
        defaultVisibility: true,
        settingsPageAvailable: true,
      });

      const settings = { key1: true, key2: false };
      const expectedKey = 'sourceNeuigkeitenStorageKey';

      await service.saveSettings(moduleInfo, StorageKeyType.SOURCE, settings);

      expect(storageServiceMock.set).toHaveBeenCalledWith(expectedKey, JSON.stringify(settings));
    });
  });

  describe('getSettings', () => {
    it('asks StorageService#getObject for the generated key', async () => {
      const moduleInfo: ModuleInfo = createModuleInfo({
        name: 'Neuigkeiten',
        category: ModuleCategory.information,
        icon: 'campaign',
        baseRoutingPath: '/news',
      });

      const expectedKey = 'sourceNeuigkeitenStorageKey';

      await service.getSettings(moduleInfo, StorageKeyType.SOURCE);

      expect(storageServiceMock.getObject).toHaveBeenCalledWith(expectedKey);
    });

    it('returns the value resolved by StorageService#getObject', async () => {
      const moduleInfo: ModuleInfo = createModuleInfo({
        name: 'Neuigkeiten',
        category: ModuleCategory.information,
        icon: 'campaign',
        baseRoutingPath: '/news',
      });

      const expected = { collectionArea: 'default-collectionArea' };
      storageServiceMock.getObject.mockResolvedValueOnce(expected);

      const result = await service.getSettings(moduleInfo, StorageKeyType.SOURCE);

      expect(result).toEqual(expected);
    });
  });

  describe('getEnabledSettingsKeys', () => {
    const moduleInfo: ModuleInfo = createModuleInfo({
      name: 'Neuigkeiten',
      category: ModuleCategory.information,
      icon: 'campaign',
      baseRoutingPath: '/news',
    });

    it('returns the keys whose values are truthy', async () => {
      const settings = { key1: true, key2: false };
      storageServiceMock.getObject.mockResolvedValue(settings);

      const result = await service.getEnabledSettingsKeys(moduleInfo, StorageKeyType.SOURCE);

      expect(result).toEqual(['key1']);
    });

    it('returns an empty array when no settings are found', async () => {
      storageServiceMock.getObject.mockResolvedValue(null);

      const result = await service.getEnabledSettingsKeys(moduleInfo, StorageKeyType.SOURCE);

      expect(result).toEqual([]);
    });
  });

  describe('getSettingsValues', () => {
    const moduleInfo: ModuleInfo = createModuleInfo({
      name: 'Neuigkeiten',
      category: ModuleCategory.information,
      icon: 'campaign',
      baseRoutingPath: '/news',
    });

    it('returns the values of the settings object', async () => {
      const settings = { key1: true, key2: false };
      storageServiceMock.getObject.mockResolvedValue(settings);

      const result = await service.getSettingsValues(moduleInfo, StorageKeyType.SOURCE);

      expect(result).toEqual([true, false]);
    });

    it('returns an empty array when no settings are found', async () => {
      storageServiceMock.getObject.mockResolvedValue(null);

      const result = await service.getSettingsValues(moduleInfo, StorageKeyType.SOURCE);

      expect(result).toEqual([]);
    });

    it('returns an empty array when settings exist but are empty', async () => {
      storageServiceMock.getObject.mockResolvedValue({});

      const result = await service.getSettingsValues(moduleInfo, StorageKeyType.SOURCE);

      expect(result).toEqual([]);
    });
  });
});

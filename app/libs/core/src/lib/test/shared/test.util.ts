import { ModuleCategory, ModuleInfo } from '../../models/menu.model';
import { Poi } from '../../models/poi.model';
import { Category } from '../../models/category.model';
import { StorageKeyType } from '../../enums/storage-key.type';

export const createModuleInfo = (overrides?: Partial<ModuleInfo>): ModuleInfo =>
  ({
    id: 'id',
    name: 'name',
    category: ModuleCategory.main,
    icon: 'icon',
    baseRoutingPath: '/baseRoutingPath',
    defaultVisibility: true,
    settingsPageAvailable: true,
    ...overrides,
  }) as ModuleInfo;

export function createMockPoi(id: string, categoryId: string): Poi {
  return {
    id,
    name: `POI ${id}`,
    description: '',
    images: [],
    location: {
      coordinates: {
        latitude: 0,
        longitude: 0,
      },
      street: 'Test Street',
      postalCode: '12345',
      city: 'Test City',
    },
    contactPoint: {
      email: 'test@example.com',
      phone: '123456789',
      contactPerson: 'Test Person',
    },
    dateModified: new Date().toISOString(),
    categories: [
      {
        id: categoryId,
        localizedNames: [{ value: 'Test Category', language: 'EN' }],
        customIcon: undefined,
        getLocalizedName: () => 'Test Category',
        storageKeyType: StorageKeyType.CORE_MAP,
      },
    ],
  } as Poi;
}

export function createMockCategory(id: string, name: string): Category {
  return new Category({
    id,
    source: 'MODULE',
    localizedNames: [{ value: name, language: 'EN' }],
    customIcon: undefined,
    storageKeyType: StorageKeyType.CORE_MAP,
  });
}

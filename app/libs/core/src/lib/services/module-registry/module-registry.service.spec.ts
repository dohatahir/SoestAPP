import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { createModuleInfo } from '../../test/shared/test.util';
import { FeatureModule, FeedResult } from '../../interfaces/feature-module.interface';
import { FeedItem } from '../../models/feed-item.model';
import { MenuItem, ModuleCategory, ModuleInfo } from '../../models/menu.model';
import { ModuleRegistryService } from './module-registry.service';
import { SettingsPersistenceService } from '../settings-persistence/settings-persistence-service';
import { StorageKeyType } from '../../enums/storage-key.type';
import { Component } from '@angular/core';
import { CanActivateFn } from '@angular/router';

@Component({
  selector: 'lib-mock-component1',
  template: '<p>Mock Component1</p>',
})
export class MockOnboardingComponent {}

@Component({
  selector: 'lib-mock-component2',
  template: '<p>Mock Component2</p>',
})
export class MockOnboarding2Component {}

describe('ModuleRegistryService', () => {
  let service: ModuleRegistryService;
  let mockSettingsPersistenceService: vi.Mocked<SettingsPersistenceService>;
  const feedItemMock: FeedItem[] = [{ creationDate: new Date() } as FeedItem];
  const routeMock = { path: 'test' };
  const mockModuleInfo: ModuleInfo = createModuleInfo({
    name: 'testModule',
    category: ModuleCategory.information,
    icon: 'icon',
    baseRoutingPath: '/baseRoutingPath',
    defaultVisibility: true,
    settingsPageAvailable: true,
  });
  const mockMenuItem: MenuItem = {
    title: 'menuItemTitle',
    icon: 'menuItemIcon',
    baseRoutingPath: '/menuItemBaseRoutingPath',
  };

  const feedResultMock: FeedResult<any> = {
    items: feedItemMock,
    totalRecords: feedItemMock.length,
  };

  const featureModuleMock1: FeatureModule<any> = {
    info: mockModuleInfo,
    feedables: () => of(feedResultMock),
    feedablesUpcoming: () => of(feedResultMock),
    feedablesUnfiltered: () => of(feedResultMock),
    feedablesActivity: () => of(feedResultMock),
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    initializeDefaultSettings: () => {},
    featureRoutes: [routeMock],
    onboardingComponent: MockOnboardingComponent,
  };

  const featureModuleMock2: FeatureModule<any> = {
    info: mockModuleInfo,
    feedables: () => of(feedResultMock),
    feedablesUpcoming: () => of(feedResultMock),
    feedablesUnfiltered: () => of(feedResultMock),
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    initializeDefaultSettings: () => {},
    featureRoutes: [routeMock],
    onboardingComponent: MockOnboarding2Component,
  };

  beforeEach(() => {
    mockSettingsPersistenceService = {
      getSettingsValues: vi.fn().mockResolvedValue([false]),
      saveSettings: vi.fn(),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        ModuleRegistryService,
        {
          provide: SettingsPersistenceService,
          useValue: mockSettingsPersistenceService,
        },
      ],
    });

    service = TestBed.inject(ModuleRegistryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('registerFeature', () => {
    it('should add a feature to features array', async () => {
      await service.registerFeature(featureModuleMock1);
      expect(service.features.length).toBe(1);
    });
  });

  describe('getModuleInfos', () => {
    it('should return array of module infos', async () => {
      await service.registerFeature(featureModuleMock1);
      const moduleInfos = service.getModuleInfos();
      expect(moduleInfos[0].name).toBe('testModule');
    });
  });

  it('should return concatenated feed items', async () => {
    await service.registerFeature(featureModuleMock1);
    const result = await firstValueFrom(service.getFeedables(0));
    expect(result).toEqual(feedItemMock);
  });

  it('should return concatenated upcoming feed items', async () => {
    await service.registerFeature(featureModuleMock1);
    const result = await firstValueFrom(service.getFeedablesUpcoming(0));
    expect(result).toEqual(feedItemMock);
  });

  it('should return concatenated unfiltered feed items', async () => {
    await service.registerFeature(featureModuleMock1);
    const result = await firstValueFrom(service.getFeedablesUnfiltered(0));
    expect(result).toEqual(feedItemMock);
  });

  describe('getFeatureRoutes', () => {
    it('should return concatenated feature routes', async () => {
      await service.registerFeature(featureModuleMock1);

      const featureRoutes = service.getFeatureRoutes();
      expect(featureRoutes[0].path).toBe('test');
    });
  });

  describe('getCoreGuards', () => {
    it('should return concatenated core guards', async () => {
      const mockGuard = () => true;
      const featureModuleWithGuards: FeatureModule<any> = {
        ...featureModuleMock1,
        coreGuards: [mockGuard],
      };
      await service.registerFeature(featureModuleWithGuards);

      const featureGuards = service.getCoreGuards();
      expect(featureGuards.length).toBe(1);
      expect(featureGuards[0]).toBe(mockGuard);
    });
  });

  describe('getOnboardingComponents', () => {
    it('should return an array of onboarding component types along with module info', async () => {
      await service.registerFeature(featureModuleMock1);
      await service.registerFeature(featureModuleMock2);
      const onboardingComponents = service.getOnboardingComponents();
      expect(onboardingComponents).toEqual([
        {
          component: MockOnboardingComponent,
          moduleInfo: mockModuleInfo,
          isLaterSelected: false,
          isActivateSelected: true,
        },
        {
          component: MockOnboarding2Component,
          moduleInfo: mockModuleInfo,
          isLaterSelected: false,
          isActivateSelected: true,
        },
      ]);
    });
  });

  describe('getMatchingModuleInfo', () => {
    it('should return matching module info', async () => {
      await service.registerFeature(featureModuleMock1);
      await service.registerFeature(featureModuleMock2);

      const moduleInfo = service.getMatchingModuleInfo(
        service.getModuleInfos(),
        '/baseRoutingPath',
      );
      expect(moduleInfo).toEqual(mockModuleInfo);
    });

    it('should return undefined if no matching module info is found', async () => {
      await service.registerFeature(featureModuleMock1);
      await service.registerFeature(featureModuleMock2);

      const moduleInfo = service.getMatchingModuleInfo(
        service.getModuleInfos(),
        '/notMatchingPath',
      );
      expect(moduleInfo).toEqual(undefined);
    });
  });

  describe('getModuleVisibility', () => {
    it('should return true when module is visible', async () => {
      service.getMatchingModuleInfo = vi.fn().mockReturnValue(mockModuleInfo);
      mockSettingsPersistenceService.getSettingsValues = vi.fn().mockResolvedValue([true]);

      const result = await service.getModuleVisibility([], mockMenuItem);
      expect(result).toBe(true);
    });

    it('should return false when module is not visible', async () => {
      service.getMatchingModuleInfo = vi.fn().mockReturnValue(mockModuleInfo);
      mockSettingsPersistenceService.getSettingsValues = vi.fn().mockResolvedValue([false]);

      const result = await service.getModuleVisibility([], mockMenuItem);
      expect(result).toBe(false);
    });

    it('should return false when no matching module is found', async () => {
      service.getMatchingModuleInfo = vi.fn().mockReturnValue(undefined);

      const result = await service.getModuleVisibility([], mockMenuItem);
      expect(result).toBe(false);
    });
  });

  describe('saveModuleSettings', () => {
    it('should call saveSettings of settingsPersistenceService', async () => {
      await service.saveModuleVisibilitySettings(mockModuleInfo, true);
      expect(mockSettingsPersistenceService.saveSettings).toHaveBeenCalledWith(
        mockModuleInfo,
        StorageKeyType.MODULE_VISIBILITY,
        {
          [mockModuleInfo.baseRoutingPath]: true,
        },
      );
    });
  });

  it('should return feed items', async () => {
    await service.registerFeature(featureModuleMock1);
    const result = await firstValueFrom(service.getFeedablesUnfiltered(0));
    expect(result).toEqual(feedItemMock);
  });

  describe('getCoreRoutes', () => {
    it('should return empty array when no features are registered', () => {
      const coreRoutes = service.getCoreRoutes();
      expect(coreRoutes).toEqual([]);
    });

    it('should return empty array when features have no coreRoutes', async () => {
      await service.registerFeature(featureModuleMock1);
      await service.registerFeature(featureModuleMock2);

      const coreRoutes = service.getCoreRoutes();
      expect(coreRoutes).toEqual([]);
    });

    it('should return concatenated coreRoutes from single feature', async () => {
      const mockRoute1 = { path: 'pre-route-1', component: MockOnboardingComponent };
      const mockRoute2 = { path: 'pre-route-2', component: MockOnboarding2Component };

      const featureModuleWithCoreRoutes: FeatureModule<any> = {
        ...featureModuleMock1,
        coreRoutes: [mockRoute1, mockRoute2],
      };

      await service.registerFeature(featureModuleWithCoreRoutes);

      const coreRoutes = service.getCoreRoutes();
      expect(coreRoutes.length).toBe(2);
      expect(coreRoutes[0]).toBe(mockRoute1);
      expect(coreRoutes[1]).toBe(mockRoute2);
    });

    it('should return concatenated coreRoutes from multiple features', async () => {
      const mockRoute1 = { path: 'pre-route-1', component: MockOnboardingComponent };
      const mockRoute2 = { path: 'pre-route-2', component: MockOnboarding2Component };
      const mockRoute3 = { path: 'pre-route-3', component: MockOnboardingComponent };

      const featureModuleWithCoreRoutes1: FeatureModule<any> = {
        ...featureModuleMock1,
        coreRoutes: [mockRoute1, mockRoute2],
      };

      const featureModuleWithCoreRoutes2: FeatureModule<any> = {
        ...featureModuleMock2,
        coreRoutes: [mockRoute3],
      };

      await service.registerFeature(featureModuleWithCoreRoutes1);
      await service.registerFeature(featureModuleWithCoreRoutes2);

      const coreRoutes = service.getCoreRoutes();
      expect(coreRoutes.length).toBe(3);
      expect(coreRoutes[0]).toBe(mockRoute1);
      expect(coreRoutes[1]).toBe(mockRoute2);
      expect(coreRoutes[2]).toBe(mockRoute3);
    });

    it('should handle mix of features with and without coreRoutes', async () => {
      const mockRoute = { path: 'pre-route', component: MockOnboardingComponent };

      const featureModuleWithCoreRoutes: FeatureModule<any> = {
        ...featureModuleMock1,
        coreRoutes: [mockRoute],
      };

      await service.registerFeature(featureModuleWithCoreRoutes);
      await service.registerFeature(featureModuleMock2);

      const coreRoutes = service.getCoreRoutes();
      expect(coreRoutes.length).toBe(1);
      expect(coreRoutes[0]).toBe(mockRoute);
    });

    it('should handle features with undefined coreRoutes', async () => {
      const featureModuleWithUndefinedCoreRoutes: FeatureModule<any> = {
        ...featureModuleMock1,
        coreRoutes: undefined,
      };

      await service.registerFeature(featureModuleWithUndefinedCoreRoutes);

      const coreRoutes = service.getCoreRoutes();
      expect(coreRoutes).toEqual([]);
    });

    it('should handle features with empty coreRoutes array', async () => {
      const featureModuleWithEmptyPreRoutes: FeatureModule<any> = {
        ...featureModuleMock1,
        coreRoutes: [],
      };

      await service.registerFeature(featureModuleWithEmptyPreRoutes);

      const preAppRoutes = service.getCoreRoutes();
      expect(preAppRoutes).toEqual([]);
    });

    it('should maintain order of coreRoutes from features', async () => {
      const route1 = { path: 'route-1', component: MockOnboardingComponent };
      const route2 = { path: 'route-2', component: MockOnboarding2Component };
      const route3 = { path: 'route-3', component: MockOnboardingComponent };
      const route4 = { path: 'route-4', component: MockOnboarding2Component };

      const feature1: FeatureModule<any> = {
        ...featureModuleMock1,
        coreRoutes: [route1, route2],
      };

      const feature2: FeatureModule<any> = {
        ...featureModuleMock2,
        coreRoutes: [route3, route4],
      };

      await service.registerFeature(feature1);
      await service.registerFeature(feature2);

      const coreRoutes = service.getCoreRoutes();
      expect(coreRoutes).toEqual([route1, route2, route3, route4]);
    });
  });

  describe('getCoreGuards', () => {
    it('should return empty array when no features are registered', () => {
      const featureGuards = service.getCoreGuards();
      expect(featureGuards).toEqual([]);
    });

    it('should return empty array when features have no guards', async () => {
      await service.registerFeature(featureModuleMock1);
      await service.registerFeature(featureModuleMock2);

      const featureGuards = service.getCoreGuards();
      expect(featureGuards).toEqual([]);
    });

    it('should return concatenated core guards from single feature', async () => {
      const mockGuard1: CanActivateFn = () => true;
      const mockGuard2: CanActivateFn = () => false;

      const featureModuleWithGuards: FeatureModule<any> = {
        ...featureModuleMock1,
        coreGuards: [mockGuard1, mockGuard2],
      };

      await service.registerFeature(featureModuleWithGuards);

      const featureGuards = service.getCoreGuards();
      expect(featureGuards.length).toBe(2);
      expect(featureGuards[0]).toBe(mockGuard1);
      expect(featureGuards[1]).toBe(mockGuard2);
    });

    it('should return concatenated core guards from multiple features', async () => {
      const mockGuard1: CanActivateFn = () => true;
      const mockGuard2: CanActivateFn = () => false;
      const mockGuard3: CanActivateFn = () => true;

      const featureModuleWithGuards1: FeatureModule<any> = {
        ...featureModuleMock1,
        coreGuards: [mockGuard1, mockGuard2],
      };

      const featureModuleWithGuards2: FeatureModule<any> = {
        ...featureModuleMock2,
        coreGuards: [mockGuard3],
      };

      await service.registerFeature(featureModuleWithGuards1);
      await service.registerFeature(featureModuleWithGuards2);

      const featureGuards = service.getCoreGuards();
      expect(featureGuards.length).toBe(3);
      expect(featureGuards[0]).toBe(mockGuard1);
      expect(featureGuards[1]).toBe(mockGuard2);
      expect(featureGuards[2]).toBe(mockGuard3);
    });

    it('should handle mix of features with and without guards', async () => {
      const mockGuard: CanActivateFn = () => true;

      const featureModuleWithGuards: FeatureModule<any> = {
        ...featureModuleMock1,
        coreGuards: [mockGuard],
      };

      await service.registerFeature(featureModuleWithGuards);
      await service.registerFeature(featureModuleMock2);

      const featureGuards = service.getCoreGuards();
      expect(featureGuards.length).toBe(1);
      expect(featureGuards[0]).toBe(mockGuard);
    });

    it('should handle features with undefined coreGuards', async () => {
      const featureModuleWithUndefinedGuards: FeatureModule<any> = {
        ...featureModuleMock1,
        coreGuards: undefined,
      };

      await service.registerFeature(featureModuleWithUndefinedGuards);

      const featureGuards = service.getCoreGuards();
      expect(featureGuards).toEqual([]);
    });

    it('should handle features with empty coreGuards array', async () => {
      const featureModuleWithEmptyGuards: FeatureModule<any> = {
        ...featureModuleMock1,
        coreGuards: [],
      };

      await service.registerFeature(featureModuleWithEmptyGuards);

      const featureGuards = service.getCoreGuards();
      expect(featureGuards).toEqual([]);
    });

    it('should maintain order of guards from features', async () => {
      const guard1: CanActivateFn = () => true;
      const guard2: CanActivateFn = () => false;
      const guard3: CanActivateFn = () => true;
      const guard4: CanActivateFn = () => false;

      const feature1: FeatureModule<any> = {
        ...featureModuleMock1,
        coreGuards: [guard1, guard2],
      };

      const feature2: FeatureModule<any> = {
        ...featureModuleMock2,
        coreGuards: [guard3, guard4],
      };

      await service.registerFeature(feature1);
      await service.registerFeature(feature2);

      const featureGuards = service.getCoreGuards();
      expect(featureGuards).toEqual([guard1, guard2, guard3, guard4]);
    });
  });
});

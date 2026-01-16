import { ModuleRegistryService } from './module-registry.service';
import { FeatureModule } from '../../interfaces/feature-module.interface';
import { ModuleCategory, ModuleInfo } from '../../models/menu.model';
import { UserAccessService } from '../auth/user-access.service';
import { TestBed } from '@angular/core/testing';

describe('ModuleRegistryService', () => {
  let service: ModuleRegistryService;
  let mockUserAccessService: UserAccessService;

  const featureModule: FeatureModule = {
    info: new ModuleInfo('Test', ModuleCategory.MODULES, 'icon', 'path'),
    routes: [{ path: 'test', component: {} as any }],
  };

  beforeEach(() => {
    mockUserAccessService = {
      hasPermission: vi.fn().mockReturnValue(true),
      hasAccess: vi.fn().mockReturnValue(true),
      isInitialized: vi.fn().mockReturnValue(true),
    } as unknown as UserAccessService;

    TestBed.configureTestingModule({
      providers: [
        ModuleRegistryService,
        { provide: UserAccessService, useValue: mockUserAccessService },
      ],
    });

    service = TestBed.inject(ModuleRegistryService);
  });

  it('should add the feature to the features list', () => {
    service.registerFeature(featureModule);
    expect(service['features'].length).toBe(1);
  });

  it('should return the info of the registered modules', () => {
    service.registerFeature(featureModule);
    const infos = service.getModuleInfos();

    expect(infos.length).toBe(1);
    expect(infos[0].name).toBe('Test');
  });

  it('should return the routes of the registered modules', () => {
    service.registerFeature(featureModule);
    const routes = service.getFeatureRoutes();

    expect(routes.length).toBe(1);
    expect(routes[0].path).toBe('test');
  });
});

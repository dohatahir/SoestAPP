import { MenuService } from './menu.service';
import { ModuleRegistryService } from '../module-registry/module-registry.service';
import { UserAccessService } from '../auth/user-access.service';
import { MenuItem, ModuleCategory, ModuleInfo } from '../../models/menu.model';
import { MenuChangeEvent } from '../../models/menu-change-event';
import { Permission } from '../../models/permission.model';
import { TestBed } from '@angular/core/testing';

describe('MenuService', () => {
  let service: MenuService;
  let mockModuleRegistry: vi.Mocked<ModuleRegistryService>;
  let mockUserAccessService: vi.Mocked<UserAccessService>;

  beforeEach(() => {
    mockModuleRegistry = {
      getModuleInfos: vi.fn(),
      registerFeature: vi.fn(),
      getFeatureRoutes: vi.fn(),
    } as unknown as ModuleRegistryService;

    mockUserAccessService = {
      hasAccess: vi.fn().mockReturnValue(true),
      isInitialized: vi.fn().mockReturnValue(true),
    } as unknown as UserAccessService;

    TestBed.configureTestingModule({
      providers: [
        MenuService,
        { provide: ModuleRegistryService, useValue: mockModuleRegistry },
        { provide: UserAccessService, useValue: mockUserAccessService },
      ],
    });

    service = TestBed.inject(MenuService);
  });

  it('should get grouped menu items based on categories', () => {
    mockModuleRegistry.getModuleInfos.mockReturnValue([
      new ModuleInfo('Module1', ModuleCategory.MODULES, 'icon1', '/path1', [], ['Test']),
      new ModuleInfo('Module2', ModuleCategory.MODULES, 'icon2', '/path2', [], ['Test']),
    ]);

    mockUserAccessService.hasAccess.mockReturnValue(true);

    const result = service.getMenuItems((item: MenuItem) => item);

    expect(result.length).toBe(1);
    expect(result[0].items.length).toBe(2);
    expect(result[0].items[0].title).toBe('Module1');
    expect(result[0].items[1].title).toBe('Module2');
  });

  it('should return all menu items if the user has admin permissions', () => {
    mockUserAccessService.hasAccess.mockImplementation((permissions: Permission[] = []) =>
      permissions.includes(Permission.Administration),
    );

    mockModuleRegistry.getModuleInfos.mockReturnValue([
      new ModuleInfo('Module1', ModuleCategory.MODULES, 'icon1', '/path1', [
        new MenuItem('SubMenu1', 'iconSub', '/subpath1', [], ['PERM1']),
      ]),
      new ModuleInfo('Module2', ModuleCategory.MODULES, 'icon2', '/path2', [
        new MenuItem('SubMenu2', 'iconSub', '/subpath2', [], ['PERM2']),
      ]),
    ]);

    const result = service.getMenuItems((item: MenuItem) => item);

    expect(result.length).toBe(1);
    expect(result[0].items.length).toBe(2);
    expect(result[0].items[0].title).toBe('Module1');
    expect(result[0].items[0].subMenuItems!.length).toBe(1);
    expect(result[0].items[1].title).toBe('Module2');
    expect(result[0].items[1].subMenuItems!.length).toBe(1);
  });

  it('should transform subMenuItems if present', () => {
    (mockModuleRegistry.getModuleInfos as ReturnType<typeof vi.fn>).mockReturnValue([
      new ModuleInfo('Module1', ModuleCategory.MODULES, 'icon1', '/path1', [
        new MenuItem('SubMenu1', 'iconSub', '/subpath1'),
      ]),
    ]);

    (mockUserAccessService.hasAccess as ReturnType<typeof vi.fn>).mockReturnValue(true);

    const result = service.getMenuItems((item: MenuItem) => item);

    expect(result[0].items[0].subMenuItems!.length).toBe(1);
    expect(result[0].items[0].subMenuItems![0].title).toBe('SubMenu1');
  });

  it('should emit menu state change events', () => {
    const sampleEvent: MenuChangeEvent = { key: 'testKey', routeEvent: true };
    let receivedEvent: MenuChangeEvent | undefined;

    service.menuSource$.subscribe((event) => {
      receivedEvent = event;
    });

    service.onMenuStateChange(sampleEvent);

    expect(receivedEvent).toBe(sampleEvent);
  });

  it('should emit reset events', () => {
    let resetEmitted = false;

    service.resetSource$.subscribe(() => {
      resetEmitted = true;
    });

    service.reset();

    expect(resetEmitted).toBe(true);
  });
});

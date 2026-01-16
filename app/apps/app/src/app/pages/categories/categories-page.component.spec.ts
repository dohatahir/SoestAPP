import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoriesPageComponent } from './categories-page.component';
import { MenuService, ModuleCategory } from '@sw-code/urbo-core';
import { getTranslocoModule } from '../../../test/transloco-testing.module';
import { ActivatedRoute } from '@angular/router';

describe('CategoriesPageComponent', () => {
  let fixture: ComponentFixture<CategoriesPageComponent>;
  let component: CategoriesPageComponent;

  const menuServiceMock = {
    getMenuItems: vi.fn(),
  };

  const mockActivatedRoute = {
    snapshot: {
      paramMap: {
        get: vi.fn().mockReturnValue('mock-id'),
      },
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CategoriesPageComponent, getTranslocoModule()],
      providers: [
        { provide: MenuService, useValue: menuServiceMock },
        {
          provide: ActivatedRoute,
          useValue: mockActivatedRoute,
        },
      ],
    });

    fixture = TestBed.createComponent(CategoriesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should load menu items from MenuService', () => {
      const mockMenuItems = [
        {
          category: ModuleCategory.main,
          menuItems: [{ title: 'Item 1', baseRoutingPath: '/path1', icon: 'icon' }],
        },
      ];

      menuServiceMock.getMenuItems.mockReturnValue(mockMenuItems);
      component.ngOnInit();

      expect(menuServiceMock.getMenuItems).toHaveBeenCalled();
      expect(component.menuItemGroups).toEqual(mockMenuItems);
    });
  });

  describe('Template rendering', () => {
    it('should render the page title', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const title = compiled.querySelector('ion-title');
      expect(title?.textContent).toContain('Your City');
    });
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NavigationListComponent } from './navigation-list.component';
import { MenuItem, NavigationListData } from './navigation-list-data.model';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { ActivatedRoute } from '@angular/router';

describe('MenuListComponent', () => {
  let component: NavigationListComponent;
  let fixture: ComponentFixture<NavigationListComponent>;

  beforeEach(() => {
    setupTestBed();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the correct number of menu items for each category', () => {
    const menuItems = fixture.debugElement.queryAll(By.css('lib-custom-horizontal-button'));
    expect(menuItems.length).toBe(3);
  });

  it('should display the correct number of menu items for each category', () => {
    const menuItems = fixture.debugElement.queryAll(By.css('lib-custom-horizontal-button'));
    expect(menuItems.length).toBe(3);
  });

  it('should correctly display icons, excluding forward icons', () => {
    const menuItems = fixture.debugElement.queryAll(By.css('lib-custom-horizontal-button'));

    expect(menuItems.length).toBe(3);

    const buttonComponents = menuItems.map((item) => item.componentInstance);
    expect(buttonComponents[0].startIcon).toBe('home');
    expect(buttonComponents[1].startIcon).toBe('settings');
    expect(buttonComponents[2].startIcon).toBe('info');
  });

  const createTestMenuListData = (): NavigationListData[] => [
    new NavigationListData('Category 1', [
      new MenuItem('Item 1', 'home', '/home'),
      new MenuItem('Item 2', 'settings', '/settings'),
    ]),
    new NavigationListData('Category 2', [new MenuItem('Item 3', 'info', '/info')]),
  ];

  const setupTestBed = (): void => {
    const mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: vi.fn().mockReturnValue(null),
        },
        queryParams: {},
      },
    };

    TestBed.configureTestingModule({
      imports: [NavigationListComponent, getTranslocoModule()],
      providers: [{ provide: ActivatedRoute, useValue: mockActivatedRoute }],
    });

    fixture = TestBed.createComponent(NavigationListComponent);
    component = fixture.componentInstance;
    component.menuItemGroups = createTestMenuListData();
    fixture.detectChanges();
  };
});

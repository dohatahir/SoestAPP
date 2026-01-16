import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewsSettingsMenuComponent } from './news-settings-menu.component';
import { NewsService } from '../../services/news.service';
import { of } from 'rxjs';
import { StorageLoaderService } from '../../services/storage-loader/storage-loader.service';
import { ConnectivityService, NavigationService, TranslationService } from '@sw-code/urbo-core';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { NEWS_MODULE_INFO } from '../../feature-news.module';
import { createNewsModuleInfo } from '../../shared/testing/news.test-utils';
import { vi } from 'vitest';
import { Component, Input } from '@angular/core';
import { ConnectivityErrorCardComponent, CustomSettingsListComponent } from '@sw-code/urbo-ui';

@Component({
  selector: 'lib-custom-settings-list',
  standalone: true,
  template: '',
})
class MockCustomSettingsListComponent {
  @Input() isLoading?: boolean;
  @Input() categoryText?: string;
  @Input() items: any;
  @Input() moduleInfo: any;
  @Input() storageKeyType: any;
  @Input() title?: string;
  @Input() skeletonCount?: number;
}

@Component({
  selector: 'lib-connectivity-error-handling-card',
  standalone: true,
  template: '',
})
class MockConnectivityErrorCardComponent {}

describe('NewsSettingsMenuComponent', () => {
  let component: NewsSettingsMenuComponent;
  let fixture: ComponentFixture<NewsSettingsMenuComponent>;

  beforeEach(() => {
    const MockNewsService = class {
      getFeed = vi.fn().mockReturnValue(of([]));
      getCategories = vi.fn().mockReturnValue(
        of([
          {
            id: 'Default Category 1',
            localizedNames: [
              { language: 'EN', value: 'Category 1' },
              { language: 'FR', value: 'Catégorie 1' },
            ],
          },
          {
            id: 'Default Category 2',
            localizedNames: [{ language: 'EN', value: 'Category 2' }],
          },
        ]),
      );
    };

    const MockStorageLoaderService = class {
      getUniqueSources = vi.fn().mockResolvedValue(['Source1', 'Source2']);
      getUserSettings = vi.fn().mockResolvedValue({
        sources: ['Source1', 'Source2'],
        categoryIds: ['Default Category 1', 'Default Category 2'],
      });
    };

    const MockConnectivityService = class {
      checkOnlineStatus = vi.fn().mockResolvedValue(true);
    };

    const mockNavigationService = {
      navigateToFeedItemDetails: vi.fn().mockResolvedValue(true),
    };

    TestBed.configureTestingModule({
      imports: [NewsSettingsMenuComponent, getTranslocoModule()],
      providers: [
        TranslationService,
        { provide: NavigationService, useValue: mockNavigationService },
        { provide: NewsService, useFactory: () => new MockNewsService() },
        {
          provide: StorageLoaderService,
          useFactory: () => new MockStorageLoaderService(),
        },
        {
          provide: ConnectivityService,
          useFactory: () => new MockConnectivityService(),
        },
        { provide: NEWS_MODULE_INFO, useValue: createNewsModuleInfo },
      ],
    });

    TestBed.overrideComponent(NewsSettingsMenuComponent, {
      remove: {
        imports: [ConnectivityErrorCardComponent, CustomSettingsListComponent],
      },
      add: {
        imports: [MockCustomSettingsListComponent, MockConnectivityErrorCardComponent],
      },
    });

    void TestBed.compileComponents();

    fixture = TestBed.createComponent(NewsSettingsMenuComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set uniqueSources and uniqueCategories based on StorageLoaderService and NewsService data', async () => {
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.uniqueSources).toEqual([{ name: 'Source1' }, { name: 'Source2' }]);
    expect(component.uniqueCategories).toEqual([
      { id: 'Default Category 1', name: 'Category 1' },
      { id: 'Default Category 2', name: 'Category 2' },
    ]);
  });

  it('should set isConnected to true if connectivity service returns online status', async () => {
    component.ngOnInit();
    expect(component.isConnected).toBe(true);
  });

  it('should correctly render ui-custom-settings-list', async () => {
    component.ngOnInit();
    fixture.detectChanges();

    const settingsList = fixture.nativeElement.querySelectorAll('lib-custom-settings-list');
    expect(settingsList.length).toBe(2);
  });
});

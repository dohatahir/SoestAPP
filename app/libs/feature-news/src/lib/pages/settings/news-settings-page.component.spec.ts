import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewsSettingsPageComponent } from './news-settings-page.component';
import { StorageService } from '@sw-code/urbo-core';
import { NewsService } from '../../services/news.service';
import { StorageLoaderService } from '../../services/storage-loader/storage-loader.service';
import { of } from 'rxjs';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { NEWS_MODULE_INFO } from '../../feature-news.module';
import { vi } from 'vitest';
import { Component } from '@angular/core';
import { NewsSettingsMenuComponent } from '../../components/news-settings-menu/news-settings-menu.component';

@Component({
  selector: 'lib-news-settings-menu',
  template: '',
})
class MockNewsSettingsMenuComponent {}

describe('SettingsMenuPage', () => {
  let component: NewsSettingsPageComponent;
  let fixture: ComponentFixture<NewsSettingsPageComponent>;

  beforeEach(() => {
    const MockStorageService = vi.fn(() => ({
      get: vi.fn(),
      getKeys: vi.fn(),
      set: vi.fn(),
      generateStorageKey: vi.fn(),
      remove: vi.fn(),
    }));

    const MockNewsService = vi.fn(() => ({
      getFeed: vi.fn().mockReturnValue(of([])),
      getCategories: vi.fn().mockReturnValue(of([])),
    }));

    const MockStorageLoaderService = vi.fn(() => ({
      getUniqueSources: vi.fn().mockResolvedValue([]),
    }));

    TestBed.configureTestingModule({
      imports: [NewsSettingsPageComponent, getTranslocoModule()],
      providers: [
        {
          provide: NEWS_MODULE_INFO,
          useValue: {
            id: '',
            defaultVisibility: false,
            name: 'Mock News Module',
            icon: 'mock-icon',
            baseRoutingPath: '/mock-news',
            category: 'mock-category',
            settingsPageAvailable: true,
            isAboutAppItself: false,
          },
        },
        { provide: StorageService, useFactory: () => new MockStorageService() },
        { provide: NewsService, useFactory: () => new MockNewsService() },
        {
          provide: StorageLoaderService,
          useFactory: () => new MockStorageLoaderService(),
        },
      ],
    });

    TestBed.overrideComponent(NewsSettingsPageComponent, {
      remove: { imports: [NewsSettingsMenuComponent] },
      add: { imports: [MockNewsSettingsMenuComponent] },
    });

    fixture = TestBed.createComponent(NewsSettingsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  test('should create', () => {
    expect(component).toBeTruthy();
  });
});

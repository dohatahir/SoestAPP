import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CitizenServicesPageComponent } from './citizen-services-page.component';
import { CitizenServiceService } from '../services/citizen-service.service';
import { provideRouter, Router } from '@angular/router';
import { CitizenServiceAdapter } from '../citizen-service.adapter';
import { of } from 'rxjs';
import {
  mockCitizenService,
  mockCitizenServicesModuleInfo,
  mockTag,
} from '../shared/testing/citizen-services-test-utils';
import { CITIZEN_SERVICES_MODULE_INFO } from '../feature-citizen-services.module';
import { getTranslocoModule } from '../../transloco-testing.module';
import { ConnectivityService, TranslationService } from '@sw-code/urbo-core';

describe('CitizenServicesPageComponent', () => {
  let component: CitizenServicesPageComponent;
  let fixture: ComponentFixture<CitizenServicesPageComponent>;
  let router: Router;

  const mockConnectivityService = {
    checkOnlineStatus: vi.fn().mockResolvedValue(true),
  };

  const mockCitizenServiceAdapter: CitizenServiceAdapter = {
    getCitizenServices: vi.fn().mockReturnValue(of([mockCitizenService()])),
    getTags: vi.fn().mockReturnValue(of([mockTag()])),
    getTagById: vi.fn().mockReturnValue(of(mockTag())),
    getById: vi.fn().mockReturnValue(of(mockCitizenService())),
    getBySearchTerm: vi.fn().mockReturnValue(of({ total: 0, items: [] })),
  };

  const mockTranslationService = {
    getCurrentLocale: vi.fn().mockReturnValue('DE'),
    translate: vi.fn().mockReturnValue('translated text'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CitizenServicesPageComponent, getTranslocoModule()],
      providers: [
        provideRouter([]),
        { provide: TranslationService, useValue: mockTranslationService },
        { provide: CitizenServiceAdapter, useValue: mockCitizenServiceAdapter },
        {
          provide: CITIZEN_SERVICES_MODULE_INFO,
          useValue: mockCitizenServicesModuleInfo,
        },
        { provide: ConnectivityService, useValue: mockConnectivityService },
        CitizenServiceService,
      ],
    });

    fixture = TestBed.createComponent(CitizenServicesPageComponent);
    component = fixture.componentInstance;

    component.allServices = [mockCitizenService()];
    fixture.detectChanges();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize data correctly in ngOnInit', () => {
    component.ngOnInit();
    expect(component.popularServices.length).toBeGreaterThan(0);
    expect(component.serviceTags.length).toBeGreaterThan(0);
  });

  it('should navigate to correct route in onFolderSelected', async () => {
    await component.onFolderSelected('123');
    expect(router.navigate).toHaveBeenCalledWith(['/townhall/category-details/123']);
  });

  it('should display the translated sub-header', () => {
    const subHeader = fixture.nativeElement.querySelector('.sub-header');
    expect(subHeader?.textContent?.trim().length).toBeGreaterThan(0);
  });
});

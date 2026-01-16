import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LegalSettingsComponent } from './legal-settings.component';
import { mockLegalModuleInfo } from '../../shared/testing/legal-test-utils';
import {
  CORE_MODULE_CONFIG,
  DeviceService,
  PrivacyService,
  StorageService,
  ToastService,
} from '@sw-code/urbo-core';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { PRIVACY_POLICY_MODULE_INFO } from '../../feature-legal.module';
import { ActivatedRoute } from '@angular/router';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { MockViewTransitionDirective } from '@sw-code/test-setup';

describe('LegalSettingsComponent', () => {
  let component: LegalSettingsComponent;
  let fixture: ComponentFixture<LegalSettingsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: {} },
        {
          provide: CORE_MODULE_CONFIG,
          useValue: { appName: 'Test App', cityName: 'Test City' },
        },
        {
          provide: PRIVACY_POLICY_MODULE_INFO,
          useValue: mockLegalModuleInfo,
        },
        {
          provide: PrivacyService,
          useValue: {
            isMatomoAvailable: vi.fn(),
            activateTracking: vi.fn(),
            deactivateTracking: vi.fn(),
            isTrackingActive: vi.fn(),
          },
        },
        {
          provide: StorageService,
          useValue: {},
        },
        {
          provide: DeviceService,
          useValue: {},
        },
        {
          provide: ToastService,
          useValue: {},
        },
      ],
      imports: [LegalSettingsComponent, getTranslocoModule(), MockViewTransitionDirective],
    });

    fixture = TestBed.createComponent(LegalSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

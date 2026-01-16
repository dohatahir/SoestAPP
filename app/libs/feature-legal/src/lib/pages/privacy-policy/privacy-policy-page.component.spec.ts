import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrivacyPolicyPageComponent } from './privacy-policy-page.component';
import { PRIVACY_POLICY_MODULE_INFO } from '../../feature-legal.module';
import { mockLegalModuleInfo } from '../../shared/testing/legal-test-utils';
import { PrivacyPolicyAdapter } from '../../services/privacy-policy.adapter';
import { of } from 'rxjs';
import { PrivacyPolicy } from '../../models/privacy-policy.model';
import { ActivatedRoute } from '@angular/router';
import { getTranslocoModule } from '../../../transloco-testing.module';
import {
  CORE_MODULE_CONFIG,
  DeviceService,
  PrivacyService,
  StorageService,
  ToastService,
  TranslationService,
} from '@sw-code/urbo-core';
import { CondensedHeaderLayoutComponent } from '@sw-code/urbo-ui';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { MockViewTransitionDirective } from '@sw-code/test-setup';

describe('PrivacyPolicyPage', () => {
  let component: PrivacyPolicyPageComponent;
  let fixture: ComponentFixture<PrivacyPolicyPageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: {} },
        { provide: TranslationService, useValue: {} },
        {
          provide: CORE_MODULE_CONFIG,
          useValue: { appName: 'Test App', cityName: 'Test City' },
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
        {
          provide: PrivacyPolicyAdapter,
          useValue: {
            getPrivacyPolicy: () =>
              of(
                new PrivacyPolicy(
                  [
                    { language: 'DE', value: 'Test Title' },
                    { language: 'EN', value: 'Test Title' },
                  ],
                  [
                    { language: 'DE', value: 'Test Content' },
                    { language: 'EN', value: 'Test Content' },
                  ],
                ),
              ),
          },
        },
        {
          provide: PRIVACY_POLICY_MODULE_INFO,
          useValue: mockLegalModuleInfo,
        },
      ],
      imports: [
        PrivacyPolicyPageComponent,
        getTranslocoModule(),
        CondensedHeaderLayoutComponent,
        MockViewTransitionDirective,
      ],
    });

    fixture = TestBed.createComponent(PrivacyPolicyPageComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load privacy policy on init', () => {
    expect(component.privacyPolicy).toBeInstanceOf(PrivacyPolicy);
  });
});

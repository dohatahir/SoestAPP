import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LegalNoticePageComponent } from './legal-notice-page.component';
import { LEGAL_NOTICE_MODULE_INFO } from '../../feature-legal.module';
import { mockLegalModuleInfo } from '../../shared/testing/legal-test-utils';
import { LegalNoticeAdapter } from '../../services/legal-notice.adapter';
import { of } from 'rxjs';
import { LegalNotice } from '../../models/legal-notice.model';
import { ActivatedRoute } from '@angular/router';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { CORE_MODULE_CONFIG, PrivacyService, TranslationService } from '@sw-code/urbo-core';
import { CondensedHeaderLayoutComponent } from '@sw-code/urbo-ui';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { MockViewTransitionDirective } from '@sw-code/test-setup';

describe('LegalPage', () => {
  let component: LegalNoticePageComponent;
  let fixture: ComponentFixture<LegalNoticePageComponent>;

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
          provide: LegalNoticeAdapter,
          useValue: {
            getLegalNotice: () =>
              of(
                new LegalNotice(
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
          provide: LEGAL_NOTICE_MODULE_INFO,
          useValue: mockLegalModuleInfo,
        },
      ],
      imports: [
        LegalNoticePageComponent,
        getTranslocoModule(),
        CondensedHeaderLayoutComponent,
        MockViewTransitionDirective,
      ],
    });

    fixture = TestBed.createComponent(LegalNoticePageComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load legal notice on init', () => {
    expect(component.legalNotice).toBeInstanceOf(LegalNotice);
  });
});

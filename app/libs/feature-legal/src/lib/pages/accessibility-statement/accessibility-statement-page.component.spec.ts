import { ACCESSIBILITY_STATEMENT_MODULE_INFO } from '../../feature-legal.module';
import { mockLegalModuleInfo } from '../../shared/testing/legal-test-utils';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccessibilityStatementPageComponent } from './accessibility-statement-page.component';
import { AccessibilityStatementAdapter } from '../../services/accessibility-statement.adapter';
import { of } from 'rxjs';
import { AccessibilityStatement } from '../../models/accessibility-statement.model';
import { ActivatedRoute } from '@angular/router';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { CORE_MODULE_CONFIG, PrivacyService, TranslationService } from '@sw-code/urbo-core';
import { CondensedHeaderLayoutComponent } from '@sw-code/urbo-ui';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { MockViewTransitionDirective } from '@sw-code/test-setup';

describe('AccessibilityStatementPage', () => {
  let component: AccessibilityStatementPageComponent;
  let fixture: ComponentFixture<AccessibilityStatementPageComponent>;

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
          provide: AccessibilityStatementAdapter,
          useValue: {
            getAccessibilityStatement: () =>
              of(
                new AccessibilityStatement(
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
          provide: ACCESSIBILITY_STATEMENT_MODULE_INFO,
          useValue: mockLegalModuleInfo,
        },
      ],
      imports: [
        AccessibilityStatementPageComponent,
        getTranslocoModule(),
        CondensedHeaderLayoutComponent,
        MockViewTransitionDirective,
      ],
    });

    fixture = TestBed.createComponent(AccessibilityStatementPageComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load accessibility statement on init', () => {
    expect(component.accessibilityStatement).toBeInstanceOf(AccessibilityStatement);
  });
});

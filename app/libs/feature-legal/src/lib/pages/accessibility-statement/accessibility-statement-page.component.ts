import { Component, inject, OnInit } from '@angular/core';
import { CondensedHeaderLayoutComponent, TranslateLocalizationPipe } from '@sw-code/urbo-ui';
import { firstValueFrom } from 'rxjs';
import { AccessibilityStatement } from '../../models/accessibility-statement.model';
import { AccessibilityStatementAdapter } from '../../services/accessibility-statement.adapter';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'lib-accessibility-statement-page',
  templateUrl: './accessibility-statement-page.component.html',
  styleUrls: ['../legal-page.component.scss'],
  imports: [CondensedHeaderLayoutComponent, TranslateLocalizationPipe],
})
export class AccessibilityStatementPageComponent implements OnInit {
  private readonly accessibilityStatementAdapter: AccessibilityStatementAdapter = inject(
    AccessibilityStatementAdapter,
  );
  protected readonly translateService: TranslocoService = inject(TranslocoService);

  accessibilityStatement?: AccessibilityStatement;

  ngOnInit(): void {
    void this.initAccessibilityStatement();
  }

  private async initAccessibilityStatement(): Promise<void> {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'accessibility-statement-page.component.ts:26',message:'initAccessibilityStatement called, before firstValueFrom',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    try {
      this.accessibilityStatement = await firstValueFrom(
        this.accessibilityStatementAdapter.getAccessibilityStatement(),
      );
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'accessibility-statement-page.component.ts:31',message:'firstValueFrom succeeded',data:{hasAccessibilityStatement:!!this.accessibilityStatement},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B,C'})}).catch(()=>{});
      // #endregion
    } catch (error: any) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'accessibility-statement-page.component.ts:33',message:'firstValueFrom rejected',data:{errorType:error?.constructor?.name,hasStatus:!!error?.status,status:error?.status,errorMessage:error?.message},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
      throw error;
    }
  }
}

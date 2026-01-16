import { Component, inject, OnInit } from '@angular/core';
import { CondensedHeaderLayoutComponent, TranslateLocalizationPipe } from '@sw-code/urbo-ui';
import { firstValueFrom } from 'rxjs';
import { LegalNotice } from '../../models/legal-notice.model';
import { LegalNoticeAdapter } from '../../services/legal-notice.adapter';

@Component({
  selector: 'lib-legal-notice-page',
  templateUrl: './legal-notice-page.component.html',
  styleUrls: ['../legal-page.component.scss'],
  imports: [CondensedHeaderLayoutComponent, TranslateLocalizationPipe],
})
export class LegalNoticePageComponent implements OnInit {
  private readonly legalNoticeAdapter: LegalNoticeAdapter = inject(LegalNoticeAdapter);

  legalNotice?: LegalNotice;

  ngOnInit(): void {
    void this.initLegalNotice();
  }

  private async initLegalNotice(): Promise<void> {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'legal-notice-page.component.ts:22',message:'initLegalNotice called, before firstValueFrom',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    try {
      this.legalNotice = await firstValueFrom(this.legalNoticeAdapter.getLegalNotice());
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'legal-notice-page.component.ts:25',message:'firstValueFrom succeeded',data:{hasLegalNotice:!!this.legalNotice},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B,C'})}).catch(()=>{});
      // #endregion
    } catch (error: any) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'legal-notice-page.component.ts:27',message:'firstValueFrom rejected',data:{errorType:error?.constructor?.name,hasStatus:!!error?.status,status:error?.status,errorMessage:error?.message},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
      throw error;
    }
  }
}

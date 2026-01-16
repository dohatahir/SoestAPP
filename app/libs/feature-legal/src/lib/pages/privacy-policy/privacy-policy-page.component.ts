import { Component, inject, OnInit } from '@angular/core';
import { LegalSettingsComponent } from '../../components/legal-settings/legal-settings.component';
import { UserDataClearComponent } from '../../components/user-data-clear/user-data-clear.component';
import { CondensedHeaderLayoutComponent, TranslateLocalizationPipe } from '@sw-code/urbo-ui';
import { PrivacyPolicyAdapter } from '../../services/privacy-policy.adapter';
import { PrivacyPolicy } from '../../models/privacy-policy.model';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'lib-privacy-policy-page',
  templateUrl: './privacy-policy-page.component.html',
  styleUrls: ['../legal-page.component.scss'],
  imports: [
    CondensedHeaderLayoutComponent,
    LegalSettingsComponent,
    UserDataClearComponent,
    TranslateLocalizationPipe,
  ],
})
export class PrivacyPolicyPageComponent implements OnInit {
  private readonly privacyPolicyAdapter: PrivacyPolicyAdapter = inject(PrivacyPolicyAdapter);

  privacyPolicy?: PrivacyPolicy;

  ngOnInit(): void {
    void this.initPrivacyPolicy();
  }

  private async initPrivacyPolicy(): Promise<void> {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'privacy-policy-page.component.ts:29',message:'initPrivacyPolicy called, before firstValueFrom',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    try {
      this.privacyPolicy = await firstValueFrom(this.privacyPolicyAdapter.getPrivacyPolicy());
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'privacy-policy-page.component.ts:32',message:'firstValueFrom succeeded',data:{hasPrivacyPolicy:!!this.privacyPolicy},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B,C'})}).catch(()=>{});
      // #endregion
    } catch (error: any) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'privacy-policy-page.component.ts:34',message:'firstValueFrom rejected',data:{errorType:error?.constructor?.name,hasStatus:!!error?.status,status:error?.status,errorMessage:error?.message},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
      throw error;
    }
  }
}

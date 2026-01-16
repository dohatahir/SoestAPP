import { inject, Injectable } from '@angular/core';
import { LegalNotice, LegalNoticeAdapter } from '@sw-code/urbo-feature-legal';
import { DefaultLegalApiClient, LegalPageResponse, LegalPageType, Language } from '@sw-code/urbo-legal-api';
import { catchError, map, Observable, of } from 'rxjs';
import { LegalNoticeMapper } from './legal-notice.mapper';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable()
export class DefaultLegalNoticeAdapter implements LegalNoticeAdapter {
  private readonly legalApiClient: DefaultLegalApiClient = inject(DefaultLegalApiClient);
  private readonly legalNoticeMapper: LegalNoticeMapper = inject(LegalNoticeMapper);

  getLegalNotice(): Observable<LegalNotice> {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'default-legal-notice.adapter.ts:13',message:'getLegalNotice called',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    return this.legalApiClient
      .getLegalPageByType(LegalPageType.Imprint)
      .pipe(
        catchError((error: HttpErrorResponse) => {
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'default-legal-notice.adapter.ts:17',message:'catchError executed',data:{errorType:error?.constructor?.name,hasStatus:!!error?.status,status:error?.status,isHttpErrorResponse:error instanceof HttpErrorResponse,errorKeys:Object.keys(error||{})},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,E'})}).catch(()=>{});
          // #endregion
          // 404 is expected when legal pages don't exist yet - return empty model
          if (error.status === 404) {
            // #region agent log
            fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'default-legal-notice.adapter.ts:19',message:'404 detected, returning empty model',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
            // #endregion
            return of(
              new LegalNotice(
                [
                  { language: Language.De, value: '' },
                  { language: Language.En, value: '' },
                ],
                [
                  { language: Language.De, value: '' },
                  { language: Language.En, value: '' },
                ],
              ),
            );
          }
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'default-legal-notice.adapter.ts:34',message:'Non-404 error, re-throwing',data:{status:error?.status},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
          // #endregion
          // Re-throw other errors
          throw error;
        }),
        map((response: LegalPageResponse | LegalNotice) => {
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'default-legal-notice.adapter.ts:36',message:'map operator executed',data:{isLegalNotice:response instanceof LegalNotice,responseType:response?.constructor?.name},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B,C'})}).catch(()=>{});
          // #endregion
          // If response is already a LegalNotice (from catchError), return it
          if (response instanceof LegalNotice) {
            return response;
          }
          // Otherwise, map the API response
          return this.legalNoticeMapper.mapToModel(response);
        }),
      );
  }
}

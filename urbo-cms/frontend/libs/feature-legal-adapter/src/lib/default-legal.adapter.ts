import { inject, Injectable } from '@angular/core';
import { Observable, take } from 'rxjs';
import { LegalAdapter } from '@sw-code/urbo-cms-feature-legal';
import {
  DefaultLegalApiClient,
  LegalPageType,
  LegalPageRequest,
  LegalPageResponse,
  SingleLocalizedLegalContentResponse,
  Language,
} from '@sw-code/urbo-cms-legal-api';

@Injectable()
export class DefaultLegalAdapter implements LegalAdapter {
  private readonly legalApi = inject(DefaultLegalApiClient);

  createLegalPage(legalPageRequest: LegalPageRequest): Observable<LegalPageResponse> {
    return this.legalApi.createLegalPage(legalPageRequest).pipe(take(1));
  }

  updateLegalPage(id: string, legalPageRequest: LegalPageRequest): Observable<LegalPageResponse> {
    return this.legalApi.updateLegalPage(id, legalPageRequest).pipe(take(1));
  }

  deleteLegalPage(id: string): Observable<void> {
    return this.legalApi.deleteLegalPage(id).pipe(take(1));
  }

  getAllLegalPages(): Observable<LegalPageResponse[]> {
    return this.legalApi.getAllLegalPages().pipe(take(1));
  }

  getLegalPage(id: string): Observable<LegalPageResponse> {
    return this.legalApi.getLegalPage(id).pipe(take(1));
  }

  getLegalPageByType(type: LegalPageType): Observable<LegalPageResponse> {
    return this.legalApi.getLegalPageByType(type).pipe(take(1));
  }

  getLegalPageContent(
    type: LegalPageType,
    language: Language,
  ): Observable<SingleLocalizedLegalContentResponse> {
    return this.legalApi.getLegalPageContent(type, language).pipe(take(1));
  }
}

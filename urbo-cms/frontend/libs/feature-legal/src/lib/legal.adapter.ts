import { Observable } from 'rxjs';
import {
  LegalContent,
  LegalLanguage,
  LegalPage,
  LegalPageType,
  LegalRequest,
} from './models/legal.model';

export abstract class LegalAdapter {
  abstract createLegalPage(payload: LegalRequest): Observable<LegalPage>;
  abstract updateLegalPage(id: string, payload: LegalRequest): Observable<LegalPage>;
  abstract deleteLegalPage(id: string): Observable<void>;
  abstract getAllLegalPages(): Observable<LegalPage[]>;
  abstract getLegalPage(id: string): Observable<LegalPage>;
  abstract getLegalPageByType(type: LegalPageType): Observable<LegalPage>;
  abstract getLegalPageContent(
    type: LegalPageType,
    language: LegalLanguage,
  ): Observable<LegalContent>;
}

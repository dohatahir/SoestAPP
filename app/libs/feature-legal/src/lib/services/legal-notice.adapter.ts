import { Observable } from 'rxjs';
import { LegalNotice } from '../models/legal-notice.model';

export abstract class LegalNoticeAdapter {
  abstract getLegalNotice(): Observable<LegalNotice>;
}

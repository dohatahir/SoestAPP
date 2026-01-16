import { Observable } from 'rxjs';
import { PrivacyPolicy } from '../models/privacy-policy.model';

export abstract class PrivacyPolicyAdapter {
  abstract getPrivacyPolicy(): Observable<PrivacyPolicy>;
}

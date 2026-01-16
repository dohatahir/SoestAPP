import { Observable } from 'rxjs';
import { AccessibilityStatement } from '../models/accessibility-statement.model';

export abstract class AccessibilityStatementAdapter {
  abstract getAccessibilityStatement(): Observable<AccessibilityStatement>;
}

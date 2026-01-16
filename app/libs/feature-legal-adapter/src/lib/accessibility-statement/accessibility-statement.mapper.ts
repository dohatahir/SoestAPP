import { Injectable } from '@angular/core';
import { LegalPageResponse } from '@sw-code/urbo-legal-api';
import { AccessibilityStatement } from '@sw-code/urbo-feature-legal';
import { LegalContentMapper } from '../legal-content.mapper';

@Injectable({ providedIn: 'root' })
export class AccessibilityStatementMapper extends LegalContentMapper<AccessibilityStatement> {
  mapToModel(dto: LegalPageResponse): AccessibilityStatement {
    if (!dto.id || !dto.translations) {
      throw new Error(`Required properties are missing in DTO: ${dto.id}`);
    }

    return new AccessibilityStatement(
      this.getTranslatedTitle(dto.translations),
      this.getTranslatedContent(dto.translations),
    );
  }
}

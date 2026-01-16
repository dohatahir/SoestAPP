import { Injectable } from '@angular/core';
import { LegalPageResponse } from '@sw-code/urbo-legal-api';
import { PrivacyPolicy } from '@sw-code/urbo-feature-legal';
import { LegalContentMapper } from '../legal-content.mapper';

@Injectable({ providedIn: 'root' })
export class PrivacyPolicyMapper extends LegalContentMapper<PrivacyPolicy> {
  mapToModel(dto: LegalPageResponse): PrivacyPolicy {
    if (!dto.id || !dto.translations) {
      throw new Error(`Required properties are missing in DTO: ${dto.id}`);
    }

    return new PrivacyPolicy(
      this.getTranslatedTitle(dto.translations),
      this.getTranslatedContent(dto.translations),
    );
  }
}

import { Injectable } from '@angular/core';
import { LegalPageResponse } from '@sw-code/urbo-legal-api';
import { LegalNotice } from '@sw-code/urbo-feature-legal';
import { LegalContentMapper } from '../legal-content.mapper';

@Injectable({ providedIn: 'root' })
export class LegalNoticeMapper extends LegalContentMapper<LegalNotice> {
  mapToModel(dto: LegalPageResponse): LegalNotice {
    if (!dto.id || !dto.translations) {
      throw new Error(`Required properties are missing in DTO: ${dto.id}`);
    }

    return new LegalNotice(
      this.getTranslatedTitle(dto.translations),
      this.getTranslatedContent(dto.translations),
    );
  }
}

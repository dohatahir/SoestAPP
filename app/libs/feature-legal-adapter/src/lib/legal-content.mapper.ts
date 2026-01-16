import {
  Language,
  LegalPageResponse,
  LocalizedLegalContentResponse,
} from '@sw-code/urbo-legal-api';
import { Localization } from '@sw-code/urbo-core';
import { LegalContent } from '@sw-code/urbo-feature-legal';

export abstract class LegalContentMapper<T extends LegalContent> {
  abstract mapToModel(dto: LegalPageResponse): T;

  protected getTranslatedTitle(
    contentResponse: Array<LocalizedLegalContentResponse>,
  ): Localization[] {
    const germanContent: LocalizedLegalContentResponse | undefined = contentResponse.find(
      (content) => content.language === Language.De,
    );
    const englishContent: LocalizedLegalContentResponse | undefined = contentResponse.find(
      (content) => content.language === Language.En,
    );
    return [
      { language: Language.De, value: germanContent?.title ?? '' },
      { language: Language.En, value: englishContent?.title ?? '' },
    ];
  }

  protected getTranslatedContent(
    contentResponse: Array<LocalizedLegalContentResponse>,
  ): Localization[] {
    const germanContent: LocalizedLegalContentResponse | undefined = contentResponse.find(
      (content) => content.language === Language.De,
    );
    const englishContent: LocalizedLegalContentResponse | undefined = contentResponse.find(
      (content) => content.language === Language.En,
    );
    return [
      { language: Language.De, value: germanContent?.contentHtml ?? '' },
      { language: Language.En, value: englishContent?.contentHtml ?? '' },
    ];
  }
}

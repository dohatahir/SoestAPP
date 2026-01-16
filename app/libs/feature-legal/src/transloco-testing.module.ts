import { TranslocoTestingModule, TranslocoTestingOptions } from '@jsverse/transloco';
import en from './lib/i18n/legal-notice/en.json';
import de from './lib/i18n/legal-notice/de.json';

export const getTranslocoModule = (options: TranslocoTestingOptions = {}) => {
  const testingOptions: TranslocoTestingOptions = {
    langs: {
      en,
      de,
      'feature_legal_notice/de': de,
      'feature_legal_notice/en': en,
    },
    translocoConfig: {
      availableLangs: ['en', 'de'],
      defaultLang: 'en',
    },
    preloadLangs: true,
    ...options,
  };

  (testingOptions.translocoConfig as any).scopeMapping = {
    feature_legal: 'feature_legal_notice',
  };

  return TranslocoTestingModule.forRoot(testingOptions);
};

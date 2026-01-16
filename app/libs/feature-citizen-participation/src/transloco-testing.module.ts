import en from './lib/i18n/en.json';
import de from './lib/i18n/de.json';
import { TranslocoTestingModule, TranslocoTestingOptions } from '@jsverse/transloco';

export const getTranslocoModule = (options: TranslocoTestingOptions = {}) => {
  const testingOptions: TranslocoTestingOptions = {
    langs: {
      en,
      de,

      'feature_citizen_participation/de': de,

      'feature_citizen_participation/en': en,
    },
    translocoConfig: {
      availableLangs: ['en', 'de'],
      defaultLang: 'en',
    },
    preloadLangs: true,
    ...options,
  };

  (testingOptions.translocoConfig as any).scopeMapping = {
    feature_citizen_participation: 'feature_citizen_participation',
  };

  return TranslocoTestingModule.forRoot(testingOptions);
};

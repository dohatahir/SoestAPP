import en from './lib/i18n/en.json';
import de from './lib/i18n/de.json';
import { TranslocoTestingModule, TranslocoTestingOptions } from '@jsverse/transloco';

/* eslint @typescript-eslint/naming-convention: 0 */

export const getTranslocoModule = (options: TranslocoTestingOptions = {}) => {
  const testingOptions: TranslocoTestingOptions = {
    langs: {
      en,
      de,
      'feature_news/de': de,
      'feature_news/en': en,
    },
    translocoConfig: {
      availableLangs: ['en', 'de'],
      defaultLang: 'en',
    },
    preloadLangs: true,
    ...options,
  };

  (testingOptions.translocoConfig as any).scopeMapping = {
    feature_news: 'feature_news',
  };

  return TranslocoTestingModule.forRoot(testingOptions);
};

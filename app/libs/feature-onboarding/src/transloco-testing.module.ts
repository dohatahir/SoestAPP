import { TranslocoTestingModule, TranslocoTestingOptions } from '@jsverse/transloco/testing';
import en from './lib/i18n/en.json';
import de from './lib/i18n/de.json';

export function getTranslocoModule(options: TranslocoTestingOptions = {}) {
  return TranslocoTestingModule.forRoot({
    langs: { en, de },
    translocoConfig: {
      availableLangs: ['en', 'de'],
      defaultLang: 'en',
    },
    preloadLangs: true,
    ...options,
  });
}

export type LegalLanguage = 'EN' | 'DE';

export type LegalPageType = 'IMPRINT' | 'PRIVACY_POLICY' | 'ACCESSIBILITY';

export interface LegalTranslation {
  language: LegalLanguage;
  title: string;
  contentHtml: string;
}

export interface LegalRequest {
  type: LegalPageType;
  translations: LegalTranslation[];
}

export interface LegalPage {
  id: string;
  type: LegalPageType;
  translations: LegalTranslation[];
}

export interface LegalContent {
  type: LegalPageType;
  language: LegalLanguage;
  title: string;
  contentHtml: string;
}

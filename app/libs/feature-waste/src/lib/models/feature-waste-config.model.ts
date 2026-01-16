import { Type } from '@angular/core';

export interface IndividualAgreementConfig {
  enabled: boolean;
  companyName: string;
}

export interface FeatureWasteConfig {
  infoCardComponent?: Type<unknown>;
  individualAgreement?: IndividualAgreementConfig;
  bannerComponent?: Type<unknown>;
}

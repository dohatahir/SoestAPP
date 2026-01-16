import { InjectionToken } from '@angular/core';

export interface SteleModuleConfig {
  apiBaseUrl: string;
}

export const STELE_MODULE_CONFIG = new InjectionToken<SteleModuleConfig>('SteleModuleConfig');

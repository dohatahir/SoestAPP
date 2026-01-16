import { InjectionToken } from '@angular/core';

export interface HelpModuleConfig {
  appName: string;
  phoneNumbers: {
    mainNumber: string;
    secondaryNumber: string;
    appSupportNumber: string;
  };
  address: {
    street: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
  };
  email: string;
  cityInfo: {
    cityName: string;
    officeName: string;
    supportCenterName: string;
    supportCenterHours: {
      en: string;
      de: string;
    };
  };
}

export const HELP_CONFIG_TOKEN = new InjectionToken<HelpModuleConfig>('WasteAppConfigToken');

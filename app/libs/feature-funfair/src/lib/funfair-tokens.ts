import { InjectionToken, Type } from '@angular/core';
import { FunfairContent } from './models/funfair-content-page.model';
import { FunfairEvent } from './models/funfair-event.model';
import { FunfairPoweredByContent } from './models/funfair-powered-by.model';
import { FunfairOpeningHours } from './models/funfair-opening-hours.model';
import { FunfairDisclaimerContent } from './models/funfair-disclaimer.model';

export interface FunfairConfig {
  appName: string;
  map: MapConfig;
  bookmarkVersion: number;
  targetTime?: string;
  initialMapModalComponent: Type<unknown>;
  contentPages: FunfairContent;
  events: FunfairEvent[];
  poweredBy: FunfairPoweredByContent;
  openingHours: FunfairOpeningHours;
  disclaimer: FunfairDisclaimerContent;
}

export interface MapConfig {
  canvasContextAttributes: {
    antialias: boolean;
  };
  pixelRatio: number;
  center: [number, number];
  tabIcon?: string;
}

export const FUNFAIR_CONFIG = new InjectionToken<FunfairConfig>('FunfairConfig');

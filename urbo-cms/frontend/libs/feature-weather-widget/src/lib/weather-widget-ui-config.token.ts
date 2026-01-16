import { InjectionToken } from '@angular/core';

export interface WeatherWidgetUiConfig {
  mapStyle?: string;
  defaultZoom?: number;
  defaultCenter?: [number, number];
}

export const WEATHER_WIDGET_UI_CONFIG = new InjectionToken<{
  mapStyle?: string;
  defaultZoom?: number;
  defaultCenter?: [number, number];
}>('WeatherWidgetUiConfig');

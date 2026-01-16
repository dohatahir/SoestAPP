import { InjectionToken, Type } from '@angular/core';

export interface WidgetSteleConfig {
  type: string;
  component: Type<unknown> | null;
}

export const WIDGET_STELE_CONFIG = new InjectionToken<WidgetSteleConfig[]>('WidgetSteleConfig');

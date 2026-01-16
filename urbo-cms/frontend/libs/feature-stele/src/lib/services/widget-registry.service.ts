import { Injectable, inject, Type } from '@angular/core';
import { WidgetSteleConfig, WIDGET_STELE_CONFIG } from '../models/widget-config.model';

@Injectable({
  providedIn: 'root',
})
export class WidgetRegistryService {
  private readonly configs = inject(WIDGET_STELE_CONFIG, { optional: true });
  private readonly widgetConfigs: WidgetSteleConfig[] = this.configs ?? [];

  getWidgetTypes(): string[] {
    return this.widgetConfigs.map((config) => config.type);
  }

  getWidgetComponent(type: string | null | undefined): Type<unknown> | null {
    if (!type?.trim()) {
      return null;
    }

    return (
      this.widgetConfigs.find((config) => config.type?.toLowerCase() === type.toLowerCase())
        ?.component ?? null
    );
  }
}

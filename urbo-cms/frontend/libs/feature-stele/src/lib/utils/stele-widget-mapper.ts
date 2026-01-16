import { Widget } from '../models/widget.model';
import { WidgetConfiguration } from '../models/stele.model';
import { GridManagerService } from '../services/grid-manager.service';

export class SteleWidgetMapper {
  static toConfigurations(
    widgets: Widget[],
    existing: WidgetConfiguration[],
  ): WidgetConfiguration[] {
    const existingMap = new Map<string, WidgetConfiguration>();
    for (const widget of existing) {
      existingMap.set(widget.id, widget);
    }

    return widgets.map((w) => {
      const widgetConfig = GridManagerService.constructWidgetConfiguration(w);
      if (existingMap.has(w.id)) {
        widgetConfig.filter = existingMap.get(w.id)?.filter || '';
      }
      return widgetConfig;
    });
  }

  static fromConfigurations(configs: WidgetConfiguration[]): Widget[] {
    return GridManagerService.mapWidgetConfigurationToWidgets(configs);
  }
}

import { Component, EventEmitter, Input, Output, inject, OnInit } from '@angular/core';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { Widget } from '../../../../models/widget.model';
import { WidgetActionBarEvent } from '../../../../models/grid-placement.model';
import { WidgetGeometry } from '../../../../models/stele.model';
import { WidgetRegistryService } from '../../../../services/widget-registry.service';

@Component({
  selector: 'lib-widget-action-bar',
  imports: [UIModule],
  templateUrl: './widget-action-bar.component.html',
  styleUrls: ['./widget-action-bar.component.scss'],
})
export class WidgetActionBarComponent implements OnInit {
  @Input() widgets: Widget[] = [];

  @Output() widgetCreation: EventEmitter<WidgetActionBarEvent> =
    new EventEmitter<WidgetActionBarEvent>();

  widgetType: string = '';
  availableWidgetTypes: string[] = [];

  private readonly widgetRegistryService = inject(WidgetRegistryService);

  ngOnInit(): void {
    this.initializeWidgetTypes();
  }

  private get normalizedWidgetType(): string {
    return this.widgetType.trim();
  }

  private initializeWidgetTypes(): void {
    this.availableWidgetTypes = this.widgetRegistryService.getWidgetTypes();
    if (this.availableWidgetTypes.length > 0) {
      this.widgetType = this.availableWidgetTypes[0];
    }
  }

  get canAddWidget(): boolean {
    return !!this.normalizedWidgetType.length;
  }

  addWidget(geometry: WidgetGeometry): void {
    this.widgetCreation.emit({ geometry, type: this.normalizedWidgetType });
  }
}

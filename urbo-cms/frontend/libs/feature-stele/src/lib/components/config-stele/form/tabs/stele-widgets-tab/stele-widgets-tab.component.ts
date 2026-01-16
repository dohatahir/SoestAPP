import {
  Component,
  EventEmitter,
  inject,
  Input,
  Output,
  SimpleChanges,
  OnChanges,
} from '@angular/core';

import { WidgetActionBarComponent } from '../../../widgets/widget-action-toolbar/widget-action-bar.component';
import { WidgetEditorComponent } from '../../../widgets/widget-editor/widget-editor.component';
import { WidgetConfiguration } from '../../../../../models/stele.model';
import { WidgetActionBarEvent } from '../../../../../models/grid-placement.model';
import { Widget } from '../../../../../models/widget.model';
import { GridManagerService } from '../../../../../services/grid-manager.service';

@Component({
  selector: 'lib-stele-widgets-tab',
  standalone: true,
  imports: [WidgetEditorComponent, WidgetActionBarComponent],
  templateUrl: './stele-widgets-tab.component.html',
})
export class SteleWidgetsTabComponent implements OnChanges {
  @Input() widgets: Widget[] = [];
  @Input({ required: true }) steleConfigurationId!: string;
  @Input() widgetConfigurations: WidgetConfiguration[] = [];
  @Input() columnCount = 3;
  @Output() widgetCreation = new EventEmitter<WidgetActionBarEvent>();
  @Output() widgetListUpdate = new EventEmitter<Widget[]>();
  @Output() widgetRemoval = new EventEmitter<string>();
  @Output() widgetConfigurationUpdate = new EventEmitter<{ widgetId: string; config: unknown }>();

  private readonly gridService = inject(GridManagerService);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['columnCount'] && !changes['columnCount'].firstChange) {
      const updated = this.gridService.initializeGridLayout(this.widgets, this.columnCount);
      this.widgetListUpdate.emit([...updated]);
    }
  }
}

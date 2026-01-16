import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { CellPosition, WidgetSizeChangeEvent } from '../../../../../models/grid-layout.model';
import { ResizeContext } from '../../../../../models/grid-placement.model';
import { WidgetGeometry } from '../../../../../models/stele.model';
import { dimensionsForType, Widget, WidgetDimensions } from '../../../../../models/widget.model';
import { AnchorPlacementService } from '../../../../../services/anchor-placement.service';
import { GridOccupancyService } from '../../../../../services/grid-occupancy.service';
import { cloneWidgetWithSize, sortWidgetsByOrder } from '../../../../../utils/layout.utils';

@Component({
  selector: 'lib-widget-size-toolbar',
  imports: [],
  templateUrl: './widget-size-toolbar.component.html',
  styleUrls: ['./widget-size-toolbar.component.scss'],
})
export class WidgetSizeToolbarComponent {
  @Input({ required: true }) widget!: Widget;
  @Input({ required: true }) columnCount: number = 0;
  @Input({ required: true }) anchoredWidgetPositions: Map<string, CellPosition> = new Map();
  @Input({ required: true }) widgets: Widget[] = [];

  @Output() sizeChange: EventEmitter<WidgetSizeChangeEvent> =
    new EventEmitter<WidgetSizeChangeEvent>();

  private readonly gridOccupancyService = inject(GridOccupancyService);
  private readonly anchorPlacementService = inject(AnchorPlacementService);

  handleWidgetResize(newWidgetType: WidgetGeometry, event?: Event): void {
    event?.stopPropagation();
    if (this.widget.geometry === newWidgetType) {
      return;
    }
    const context: ResizeContext = this.buildResizeContext(this.widget, newWidgetType);
    const updatedWidgets: Widget[] = this.replaceResizedWidget(
      this.widget,
      newWidgetType,
      context.dimensions,
    );
    this.updateAnchorAfterResize(this.widget, context.isAnchored, context.startColumnIndex);
    const sortedWidgets: Widget[] = sortWidgetsByOrder(updatedWidgets);
    this.sizeChange.emit({
      sortedWidgets,
      preferredCell: context.preferredCell,
      anchoredWidgetPositions: this.anchoredWidgetPositions,
    });
  }

  private replaceResizedWidget(
    target: Widget,
    newType: WidgetGeometry,
    dimensions: WidgetDimensions,
  ): Widget[] {
    return this.widgets.map((widget: Widget) => {
      const matchesTargetWidget: boolean = widget.id === target.id;
      if (matchesTargetWidget) {
        return cloneWidgetWithSize(widget, newType, dimensions);
      }
      return widget;
    });
  }

  private buildResizeContext(widget: Widget, newType: WidgetGeometry): ResizeContext {
    const isAnchored: boolean = this.anchoredWidgetPositions.has(widget.id);
    const previousCell: CellPosition = {
      columnIndex: widget.columnIndex,
      rowIndex: widget.rowIndex,
    };
    const dimensions: WidgetDimensions = dimensionsForType(newType);
    const startColumnIndex: number = this.gridOccupancyService.calculateConstrainedColumnStartIndex(
      widget.columnIndex,
      this.columnCount,
      dimensions.width,
    );
    return new ResizeContext(isAnchored, previousCell, dimensions, startColumnIndex);
  }

  private updateAnchorAfterResize(widget: Widget, isAnchored: boolean, columnIndex: number): void {
    this.anchoredWidgetPositions = this.anchorPlacementService.updateAnchorsAfterResize(
      this.anchoredWidgetPositions,
      widget,
      isAnchored,
      columnIndex,
    );
  }
}

import { inject, Injectable } from '@angular/core';
import { AnchoredWidgetsPartition, Anchors } from '../models/anchors.model';
import { CellPosition } from '../models/grid-layout.model';
import {
  AnchoredWidgetPlacementConfig,
  AnchorPlacementResult,
  WidgetPlacementContext,
} from '../models/grid-placement.model';
import { Widget, WidgetDimensions } from '../models/widget.model';
import { cloneWidgetWithPosition } from '../utils/layout.utils';
import { GridOccupancyService } from './grid-occupancy.service';

@Injectable({ providedIn: 'root' })
export class AnchorPlacementService {
  private readonly gridOccupancyService = inject(GridOccupancyService);

  public placeAnchors(config: AnchoredWidgetPlacementConfig): Widget[] {
    const context: WidgetPlacementContext = {
      grid: config.grid,
      maxColumns: config.maxColumns,
    };
    const anchors: Anchors = new Anchors(config.anchors);
    const orderedWidgets: Widget[] = this.orderAnchors(
      config.anchoredWidgets,
      config.priorityWidgetId,
    );
    const placedWidgets: Widget[] = [];
    for (const widget of orderedWidgets) {
      const widgetAnchor: CellPosition | undefined = anchors.get(widget.id);
      if (!widgetAnchor) {
        continue;
      }
      const result: AnchorPlacementResult = this.placeSingleAnchor(widget, widgetAnchor, context);
      placedWidgets.push(result.widget);
      anchors.updateAfterPlacement(result.widget, result.collided);
    }
    return placedWidgets;
  }

  private orderAnchors(anchored: Widget[], priorityWidgetId?: string): Widget[] {
    return anchored.slice().sort((a: Widget, b: Widget) => {
      if (a.id === priorityWidgetId) {
        return -1;
      }
      if (b.id === priorityWidgetId) {
        return 1;
      }
      return a.order - b.order;
    });
  }

  private placeSingleAnchor(
    widget: Widget,
    desired: CellPosition,
    context: WidgetPlacementContext,
  ): AnchorPlacementResult {
    const desiredColumnIndex: number = this.gridOccupancyService.getValidStartColumnIndex(
      desired.columnIndex,
      widget.width,
      context.maxColumns,
    );
    const desiredRowIndex: number = Math.max(0, desired.rowIndex);
    const dimensions: WidgetDimensions = {
      width: widget.width,
      height: widget.height,
    };
    if (
      this.gridOccupancyService.isCellRangeAvailable(
        context,
        desiredColumnIndex,
        desiredRowIndex,
        dimensions,
      )
    ) {
      return this.placeAnchorAtAvailableCell(widget, desiredColumnIndex, desiredRowIndex, context);
    }
    return this.placeAnchorByFindingNextAvailableRow(
      widget,
      desiredColumnIndex,
      desiredRowIndex,
      context,
      dimensions,
    );
  }

  private placeAnchorAtAvailableCell(
    widget: Widget,
    columnIndex: number,
    rowIndex: number,
    context: WidgetPlacementContext,
  ): AnchorPlacementResult {
    const clonedWidget: Widget = cloneWidgetWithPosition(widget, {
      columnIndex,
      rowIndex,
    });
    const dimensions: WidgetDimensions = {
      width: widget.width,
      height: widget.height,
    };
    this.gridOccupancyService.markCells(context.grid, { columnIndex, rowIndex }, dimensions, true);
    return { widget: clonedWidget, collided: false };
  }

  private placeAnchorByFindingNextAvailableRow(
    widget: Widget,
    columnIndex: number,
    startRowIndex: number,
    context: WidgetPlacementContext,
    dimensions: WidgetDimensions,
  ): AnchorPlacementResult {
    const rowIndex: number = this.gridOccupancyService.findNextAvailableRow(
      context,
      columnIndex,
      dimensions,
      startRowIndex,
    );
    const widgetCloneWithPosition: Widget = cloneWidgetWithPosition(widget, {
      columnIndex,
      rowIndex,
    });
    this.gridOccupancyService.markCells(context.grid, { columnIndex, rowIndex }, dimensions, true);
    return { widget: widgetCloneWithPosition, collided: true };
  }

  public categorizeWidgetsByAnchoredStatus(
    widgetsInOrder: Widget[],
    anchorsMap: Map<string, CellPosition>,
  ): AnchoredWidgetsPartition {
    const anchors: Anchors = new Anchors(anchorsMap);
    return anchors.categorizeWidgets(widgetsInOrder);
  }

  public updateAnchorPositions(widgets: Widget[], anchorsMap: Map<string, CellPosition>): void {
    const anchors: Anchors = new Anchors(anchorsMap);
    anchors.updateFromWidgets(widgets);
  }

  public updateAnchorsAfterResize(
    anchorsMap: Map<string, CellPosition>,
    widget: Widget,
    isAnchored: boolean,
    columnIndex: number,
  ): Map<string, CellPosition> {
    const anchors: Anchors = new Anchors(anchorsMap);
    anchors.updateAfterResize(widget, isAnchored, columnIndex);
    return anchors.toMap();
  }
}

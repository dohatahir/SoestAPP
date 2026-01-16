import { inject, Injectable } from '@angular/core';
import {
  CellPosition,
  CssStyleMap,
  Grid,
  WidgetPlacementPreview,
} from '../models/grid-layout.model';
import {
  DenseGridLayoutConfiguration,
  MAX_ROW_SCAN_LIMIT,
  PriorityWidgetPlacement,
  WidgetPlacementContext,
} from '../models/grid-placement.model';
import { Widget, WidgetDimensions } from '../models/widget.model';
import { cloneWidgetWithOrder, cloneWidgetWithPosition } from '../utils/layout.utils';
import { GridOccupancyService } from './grid-occupancy.service';

export const EXTRA_ROWS_FOR_SWEEP: number = 20;
export const MIN_ROWS_FOR_SWEEP: number = 40;
export const EXTRA_ROWS_FOR_NEAREST_FIT: number = 60;

@Injectable({ providedIn: 'root' })
export class LayoutHelpersService {
  private readonly gridOccupancyService = inject(GridOccupancyService);

  private sortRowThenColumn(widgets: Widget[]): Widget[] {
    return widgets
      .slice()
      .sort((a: Widget, b: Widget) => a.rowIndex - b.rowIndex || a.columnIndex - b.columnIndex);
  }

  public sortVisualThenOrder(widgets: Widget[]): Widget[] {
    return widgets
      .slice()
      .sort(
        (a: Widget, b: Widget) =>
          a.rowIndex - b.rowIndex || a.columnIndex - b.columnIndex || a.order - b.order,
      );
  }

  public cloneWidgetsWithVisualOrder(widgets: Widget[]): Widget[] {
    return this.sortRowThenColumn(widgets).map((widget: Widget, order: number) =>
      cloneWidgetWithOrder(widget, order),
    );
  }

  public arrangeWidgetsStartingFromTopLeft(
    widgets: Widget[],
    maxColumns: number,
    grid: Grid,
  ): Widget[] {
    const context: WidgetPlacementContext = { grid, maxColumns };
    const placedWidgets: Widget[] = [];
    for (const widget of widgets.slice().sort((a, b) => a.order - b.order)) {
      const dimensions: WidgetDimensions = {
        width: widget.width,
        height: widget.height,
      };
      const cell: CellPosition = this.findFirstFit(context, dimensions);
      placedWidgets.push(cloneWidgetWithPosition(widget, cell));
      this.gridOccupancyService.markCells(grid, cell, dimensions, true);
    }
    return placedWidgets;
  }

  public stackWidgetsportraitly(widgets: Widget[], maxColumns: number): Widget[] {
    const context: WidgetPlacementContext = {
      grid: this.gridOccupancyService.createEmptyGrid(),
      maxColumns,
    };
    const result: Widget[] = [];
    for (const widget of this.sortRowThenColumn(widgets)) {
      const rowIndex: number = this.findHighestRowIndex(context, widget);
      result.push(
        cloneWidgetWithPosition(widget, {
          columnIndex: widget.columnIndex,
          rowIndex: rowIndex,
        }),
      );
      const dimensions: WidgetDimensions = {
        width: widget.width,
        height: widget.height,
      };
      this.gridOccupancyService.markCells(
        context.grid,
        { columnIndex: widget.columnIndex, rowIndex },
        dimensions,
        true,
      );
    }
    return result;
  }

  private findHighestRowIndex(context: WidgetPlacementContext, widget: Widget): number {
    let rowIndex: number = 0;
    const dimensions: WidgetDimensions = {
      width: widget.width,
      height: widget.height,
    };
    while (
      !this.gridOccupancyService.isCellRangeAvailable(
        context,
        widget.columnIndex,
        rowIndex,
        dimensions,
      )
    ) {
      rowIndex++;
      if (rowIndex > MAX_ROW_SCAN_LIMIT) {
        break;
      }
    }
    return rowIndex;
  }

  public findFirstFit(context: WidgetPlacementContext, dimensions: WidgetDimensions): CellPosition {
    let scanRow = 0;
    for (let attempts = 0; attempts < MAX_ROW_SCAN_LIMIT; attempts++) {
      for (let scanColumn = 0; scanColumn <= context.maxColumns - dimensions.width; scanColumn++) {
        if (
          this.gridOccupancyService.isCellRangeAvailable(context, scanColumn, scanRow, dimensions)
        ) {
          this.gridOccupancyService.expandGridRows(
            context.grid,
            scanRow + dimensions.height,
            context.maxColumns,
          );
          return { columnIndex: scanColumn, rowIndex: scanRow };
        }
      }
      scanRow++;
    }
    return { columnIndex: 0, rowIndex: 0 };
  }

  public findNearestFit(
    context: WidgetPlacementContext,
    dimensions: WidgetDimensions,
    prefer: CellPosition,
  ): CellPosition {
    let nearestCell: CellPosition | null = null;
    let bestDistance: number = Infinity;
    const maxRowCount: number = this.getNearestFitRowLimit(context);
    for (let rowIndex = 0; rowIndex < maxRowCount; rowIndex++) {
      this.gridOccupancyService.expandGridRows(
        context.grid,
        rowIndex + dimensions.height,
        context.maxColumns,
      );
      for (
        let columnIndex: number = 0;
        columnIndex <= context.maxColumns - dimensions.width;
        columnIndex++
      ) {
        if (
          !this.gridOccupancyService.isCellRangeAvailable(
            context,
            columnIndex,
            rowIndex,
            dimensions,
          )
        ) {
          continue;
        }
        const manhattanDistance: number = this.calculateManhattanDistance(
          { columnIndex, rowIndex },
          prefer,
        );
        if (manhattanDistance < bestDistance) {
          bestDistance = manhattanDistance;
          nearestCell = { columnIndex: columnIndex, rowIndex: rowIndex };
          if (bestDistance === 0) {
            return nearestCell;
          }
        }
      }
    }
    return nearestCell ?? this.findFirstFit(context, dimensions);
  }

  private getNearestFitRowLimit(context: WidgetPlacementContext): number {
    return Math.max(context.grid.length + EXTRA_ROWS_FOR_NEAREST_FIT, EXTRA_ROWS_FOR_NEAREST_FIT);
  }

  private calculateManhattanDistance(position: CellPosition, prefer: CellPosition): number {
    return (
      Math.abs(position.columnIndex - prefer.columnIndex) +
      Math.abs(position.rowIndex - prefer.rowIndex)
    );
  }

  public getSweepRowCountLimit(context: WidgetPlacementContext): number {
    return Math.max(context.grid.length + EXTRA_ROWS_FOR_SWEEP, MIN_ROWS_FOR_SWEEP);
  }

  public findWidgetById(remaining: Widget[], id: string): Widget | null {
    const index: number = remaining.findIndex((widget: Widget) => widget.id === id);
    if (index === -1) {
      return null;
    }
    const extractedWidget: Widget | undefined = remaining.splice(index, 1)[0];
    return extractedWidget;
  }

  public findFirstFittingWidgetIndexAtCell(
    availableWidgets: Widget[],
    context: WidgetPlacementContext,
    columnIndex: number,
    rowIndex: number,
  ): number {
    return availableWidgets.findIndex((widget: Widget) => {
      const dimensions: WidgetDimensions = {
        width: widget.width,
        height: widget.height,
      };
      return this.gridOccupancyService.isCellRangeAvailable(
        context,
        columnIndex,
        rowIndex,
        dimensions,
      );
    });
  }

  public placeWidgetAtCell(
    widget: Widget,
    columnIndex: number,
    rowIndex: number,
    placedWidget: Widget[],
    context: WidgetPlacementContext,
  ): void {
    placedWidget.push(cloneWidgetWithPosition(widget, { columnIndex, rowIndex }));
    this.gridOccupancyService.markCells(
      context.grid,
      { columnIndex, rowIndex },
      { width: widget.width, height: widget.height },
      true,
    );
  }

  public buildPriorityPlacement(
    priorityWidgetId: string | undefined,
    preferredCell: CellPosition | undefined,
    anchors: Map<string, CellPosition>,
  ): PriorityWidgetPlacement | undefined {
    if (!priorityWidgetId) {
      return undefined;
    }
    if (anchors.has(priorityWidgetId)) {
      return undefined;
    }
    return { id: priorityWidgetId, preferredPosition: preferredCell };
  }

  public static buildLayoutConfig(
    sortedWidgets: Widget[],
    anchors: Map<string, CellPosition>,
    priorityWidgetId?: string,
    preferredCell?: CellPosition,
  ): DenseGridLayoutConfiguration {
    const configuration: DenseGridLayoutConfiguration = { sortedWidgets, anchors };
    if (priorityWidgetId) {
      configuration.priorityWidgetId = priorityWidgetId;
    }
    if (preferredCell) {
      configuration.preferredCell = preferredCell;
    }
    return configuration;
  }

  public static constructPreviewGridStyle(
    placementPreview: WidgetPlacementPreview | null,
  ): CssStyleMap {
    if (!placementPreview) {
      return {};
    }
    const { columnIndex, rowIndex, width, height } = placementPreview;
    return {
      gridColumn: `${columnIndex + 1} / span ${width}`,
      gridRow: `${rowIndex + 1} / span ${height}`,
    };
  }

  public static reassignWidgetPositions(widgets: Widget[]): Widget[] {
    return widgets.map(
      (widget, index) =>
        new Widget(
          widget.id,
          index,
          widget.geometry,
          widget.type,
          widget.columnIndex,
          widget.rowIndex,
        ),
    );
  }
}

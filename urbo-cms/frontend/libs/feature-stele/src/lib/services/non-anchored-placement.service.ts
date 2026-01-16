import { inject, Injectable } from '@angular/core';
import { CellPosition, Grid } from '../models/grid-layout.model';
import {
  MAX_ROW_SCAN_LIMIT,
  NonAnchoredWidgetPlacementConfig,
  PriorityWidgetPlacement,
  WidgetPlacementContext,
} from '../models/grid-placement.model';
import { Widget, WidgetDimensions } from '../models/widget.model';
import { cloneWidgetWithPosition } from '../utils/layout.utils';
import { GridOccupancyService } from './grid-occupancy.service';
import { LayoutHelpersService } from './layout-helpers.service';

@Injectable({ providedIn: 'root' })
export class NonAnchoredPlacementService {
  private readonly gridOccupancyService = inject(GridOccupancyService);
  private readonly layoutHelpersService = inject(LayoutHelpersService);

  public positionNonAnchoredWidgets(config: NonAnchoredWidgetPlacementConfig): Widget[] {
    const context: WidgetPlacementContext = {
      grid: config.grid,
      maxColumns: config.maxColumns,
    };
    const remainingWidgets: Widget[] = this.layoutHelpersService.sortVisualThenOrder(
      config.nonAnchoredWidgets,
    );
    const placedWidgets: Widget[] = [];
    this.placeWidgetByPriority(remainingWidgets, placedWidgets, context, config.priorityPlacement);
    this.fillTopLeftGaps(remainingWidgets, placedWidgets, context);
    return placedWidgets;
  }

  private placeWidgetByPriority(
    remaining: Widget[],
    placed: Widget[],
    context: WidgetPlacementContext,
    prioritySpec?: PriorityWidgetPlacement,
  ): void {
    if (!prioritySpec) {
      return;
    }
    const widget: Widget | null = this.layoutHelpersService.findWidgetById(
      remaining,
      prioritySpec.id,
    );
    if (!widget) {
      return;
    }
    const cell: CellPosition = this.resolvePlacementCell(
      context,
      widget,
      prioritySpec.preferredPosition,
    );
    this.applyWidgetPlacement(placed, context.grid, widget, cell);
  }

  private resolvePlacementCell(
    context: WidgetPlacementContext,
    widget: Widget,
    preferredPosition?: CellPosition,
  ): CellPosition {
    const dimensions: WidgetDimensions = {
      width: widget.width,
      height: widget.height,
    };
    if (preferredPosition) {
      return this.layoutHelpersService.findNearestFit(context, dimensions, preferredPosition);
    }
    return this.layoutHelpersService.findFirstFit(context, dimensions);
  }

  private applyWidgetPlacement(
    placedWidgets: Widget[],
    grid: Grid,
    widget: Widget,
    cell: CellPosition,
  ): void {
    placedWidgets.push(cloneWidgetWithPosition(widget, cell));
    const dimensions: WidgetDimensions = {
      width: widget.width,
      height: widget.height,
    };
    this.gridOccupancyService.markCells(grid, cell, dimensions, true);
  }

  private fillTopLeftGaps(
    remainingWidgets: Widget[],
    placedWidgets: Widget[],
    context: WidgetPlacementContext,
  ): void {
    let iterations: number = 0;
    while (remainingWidgets.length > 0 && iterations++ < MAX_ROW_SCAN_LIMIT) {
      if (this.placeWidgetsInFirstAvailableCells(remainingWidgets, placedWidgets, context)) {
        continue;
      }
      const widget: Widget | undefined = remainingWidgets.shift();
      if (!widget) {
        break;
      }
      const dimensions: WidgetDimensions = {
        width: widget.width,
        height: widget.height,
      };
      const cell: CellPosition = this.layoutHelpersService.findFirstFit(context, dimensions);
      placedWidgets.push(cloneWidgetWithPosition(widget, cell));
      this.gridOccupancyService.markCells(context.grid, cell, dimensions, true);
    }
  }

  private placeWidgetsInFirstAvailableCells(
    availableWidgets: Widget[],
    placedWidgets: Widget[],
    context: WidgetPlacementContext,
  ): boolean {
    let hasLayoutBeenUpdated: boolean = false;
    const targetRows: number = this.layoutHelpersService.getSweepRowCountLimit(context);
    for (
      let rowIndex: number = 0;
      rowIndex < targetRows && availableWidgets.length > 0;
      rowIndex++
    ) {
      this.gridOccupancyService.expandGridToIncludeRow(context, rowIndex);
      if (this.fillRowFirstAvailableCells(rowIndex, availableWidgets, placedWidgets, context)) {
        hasLayoutBeenUpdated = true;
      }
    }
    return hasLayoutBeenUpdated;
  }

  private fillRowFirstAvailableCells(
    rowIndex: number,
    availableWidgets: Widget[],
    placed: Widget[],
    context: WidgetPlacementContext,
  ): boolean {
    let isRowModified = false;
    for (
      let columnIndex = 0;
      columnIndex < context.maxColumns && availableWidgets.length > 0;
      columnIndex++
    ) {
      if (
        this.tryPlaceFirstFittingWidgetAtCell(
          rowIndex,
          columnIndex,
          availableWidgets,
          placed,
          context,
        )
      ) {
        isRowModified = true;
      }
    }
    return isRowModified;
  }

  private tryPlaceFirstFittingWidgetAtCell(
    rowIndex: number,
    columnIndex: number,
    availableWidgets: Widget[],
    placedWidgets: Widget[],
    context: WidgetPlacementContext,
  ): boolean {
    const rowArray: boolean[] | undefined = context.grid[rowIndex];
    if (rowArray[columnIndex]) {
      return false;
    }
    const index: number = this.layoutHelpersService.findFirstFittingWidgetIndexAtCell(
      availableWidgets,
      context,
      columnIndex,
      rowIndex,
    );
    if (index === -1) {
      return false;
    }
    const spliced = availableWidgets.splice(index, 1);
    if (spliced.length === 0) {
      return false;
    }
    const widget: Widget = spliced[0];
    this.layoutHelpersService.placeWidgetAtCell(
      widget,
      columnIndex,
      rowIndex,
      placedWidgets,
      context,
    );
    return true;
  }
}

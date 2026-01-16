import { Injectable } from '@angular/core';
import { CellPosition, Grid } from '../models/grid-layout.model';
import { MAX_ROW_SCAN_LIMIT, WidgetPlacementContext } from '../models/grid-placement.model';
import { WidgetDimensions } from '../models/widget.model';

@Injectable({ providedIn: 'root' })
export class GridOccupancyService {
  createEmptyGrid(): Grid {
    return [];
  }

  public expandGridRows(grid: Grid, requiredRowCount: number, maxColumns: number): void {
    while (grid.length < requiredRowCount) {
      grid.push(new Array(maxColumns).fill(false));
    }
  }

  public isCellRangeAvailable(
    context: WidgetPlacementContext,
    columnIndex: number,
    rowIndex: number,
    dimensions: WidgetDimensions,
  ): boolean {
    const exceedsMaxColumns: boolean = columnIndex + dimensions.width > context.maxColumns;
    const isOutOfBounds: boolean = columnIndex < 0 || rowIndex < 0 || exceedsMaxColumns;
    if (isOutOfBounds) {
      return false;
    }
    this.expandGridRows(context.grid, rowIndex + dimensions.height, context.maxColumns);
    for (let y = 0; y < dimensions.height; y++) {
      for (let x = 0; x < dimensions.width; x++) {
        const rowArray: boolean[] | undefined = context.grid[rowIndex + y];
        if (rowArray[columnIndex + x]) {
          return false;
        }
      }
    }
    return true;
  }

  public markCells(
    grid: Grid,
    position: CellPosition,
    dimensions: WidgetDimensions,
    value: boolean,
  ): void {
    for (let y = 0; y < dimensions.height; y++) {
      for (let x = 0; x < dimensions.width; x++) {
        const rowArray: boolean[] | undefined = grid[position.rowIndex + y];
        if (!rowArray) {
          continue;
        }
        rowArray[position.columnIndex + x] = value;
      }
    }
  }

  public getValidStartColumnIndex(column: number, width: number, maxColumns: number): number {
    const maxStartIndex: number = maxColumns - width;
    return Math.max(0, Math.min(maxStartIndex, column));
  }

  public expandGridToIncludeRow(context: WidgetPlacementContext, targetRowIndex: number): void {
    this.expandGridRows(context.grid, targetRowIndex + 1, context.maxColumns);
  }

  public calculateConstrainedColumnStartIndex(
    columnIndex: number,
    columnCount: number,
    width: number,
  ): number {
    const maxColumnStart: number = columnCount - width;
    return Math.max(0, Math.min(maxColumnStart, columnIndex));
  }

  public findNextAvailableRow(
    context: WidgetPlacementContext,
    columnIndex: number,
    dimensions: WidgetDimensions,
    startRowIndex: number,
    maxRowScanLimit: number = MAX_ROW_SCAN_LIMIT,
  ): number {
    let rowIndex: number = startRowIndex;
    while (!this.isCellRangeAvailable(context, columnIndex, rowIndex, dimensions)) {
      rowIndex++;
      if (rowIndex > maxRowScanLimit) break;
    }
    return rowIndex;
  }
}

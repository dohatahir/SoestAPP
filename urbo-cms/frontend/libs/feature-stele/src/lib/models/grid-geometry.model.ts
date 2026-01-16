import { parseCssLength, parseFirstLengthToken } from '../utils/layout.utils';
import { CellPosition } from './grid-layout.model';
import { Widget } from './widget.model';

export class GridLayoutGeometry {
  constructor(
    public readonly cellWidthInPx: number,
    public readonly cellHeightInPx: number,
    public readonly columnGapInPx: number,
    public readonly rowGapInPx: number,
  ) {}

  public get columnSnapDistanceInPx(): number {
    return this.cellWidthInPx + this.columnGapInPx;
  }

  public get rowSnapDistanceInPx(): number {
    return this.cellHeightInPx + this.rowGapInPx;
  }

  public static fromComputedStyle(element: HTMLElement): GridLayoutGeometry {
    const styles: CSSStyleDeclaration = getComputedStyle(element);
    const cellWidthInPx: number = parseFirstLengthToken(styles.gridTemplateColumns);
    const cellHeightInPx: number = parseCssLength(styles.gridAutoRows);
    const columnGapInPx: number = parseCssLength(styles.columnGap);
    const rowGapInPx: number = parseCssLength(styles.rowGap);
    return new GridLayoutGeometry(cellWidthInPx, cellHeightInPx, columnGapInPx, rowGapInPx);
  }

  public determineNearestCellForDrop(
    containerRect: DOMRect,
    widgetRect: DOMRect,
    widget: Widget,
    columnCount: number,
  ): CellPosition {
    const relativeLeft: number = widgetRect.left - containerRect.left;
    const relativeTop: number = widgetRect.top - containerRect.top;
    const columnIndex: number = Math.round(relativeLeft / this.columnSnapDistanceInPx);
    const rowIndex: number = Math.round(relativeTop / this.rowSnapDistanceInPx);
    return GridLayoutGeometry.normalizeCellPositionToGrid(
      columnIndex,
      rowIndex,
      widget,
      columnCount,
    );
  }

  public static normalizeCellPositionToGrid(
    columnIndex: number,
    rowIndex: number,
    widget: Widget,
    columnCount: number,
  ): CellPosition {
    const maxStartColumnIndex: number = columnCount - widget.width;
    const boundedColumnIndex: number = Math.max(0, Math.min(maxStartColumnIndex, columnIndex));
    const boundedRowIndex: number = Math.max(0, rowIndex);
    return { columnIndex: boundedColumnIndex, rowIndex: boundedRowIndex };
  }
}

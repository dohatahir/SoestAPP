import { Widget } from './widget.model';

export type Grid = boolean[][];

export interface CellPosition {
  columnIndex: number;
  rowIndex: number;
}

export interface WidgetPlacementPreview {
  columnIndex: number;
  rowIndex: number;
  width: number;
  height: number;
}

export interface CssStyleMap {
  [cssProperty: string]: string;
}

export interface WidgetSizeChangeEvent {
  sortedWidgets: Widget[];
  preferredCell: CellPosition | undefined;
  anchoredWidgetPositions: Map<string, CellPosition>;
}

import { CellPosition, Grid } from './grid-layout.model';
import { WidgetGeometry } from './stele.model';
import { Widget, WidgetDimensions } from './widget.model';

export interface DenseGridLayoutConfiguration {
  sortedWidgets: Widget[];
  anchors: Map<string, CellPosition>;
  priorityWidgetId?: string;
  preferredCell?: CellPosition;
}

export interface WidgetGrid {
  widgets: Widget[];
  anchors: Map<string, CellPosition>;
}

export interface PriorityWidgetPlacement {
  id: string;
  preferredPosition?: CellPosition;
}

export class ResizeContext {
  constructor(
    public readonly isAnchored: boolean,
    public readonly previousCell: CellPosition,
    public readonly dimensions: WidgetDimensions,
    public readonly startColumnIndex: number,
  ) {}

  get preferredCell(): CellPosition | undefined {
    return this.isAnchored ? undefined : this.previousCell;
  }
}

export interface NonAnchoredWidgetPlacementConfig {
  nonAnchoredWidgets: Widget[];
  grid: Grid;
  maxColumns: number;
  priorityPlacement?: PriorityWidgetPlacement;
}

export interface AnchoredWidgetPlacementConfig {
  anchoredWidgets: Widget[];
  anchors: Map<string, CellPosition>;
  grid: Grid;
  maxColumns: number;
  priorityWidgetId?: string;
}

export interface WidgetPlacementContext {
  grid: Grid;
  maxColumns: number;
}

export const MAX_ROW_SCAN_LIMIT: number = 1000;

export interface AnchorPlacementResult {
  widget: Widget;
  collided: boolean;
}

export interface WidgetActionBarEvent {
  geometry: WidgetGeometry;
  type: string;
}

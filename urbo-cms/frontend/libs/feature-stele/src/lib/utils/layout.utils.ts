import { CellPosition, CssStyleMap } from '../models/grid-layout.model';
import { WidgetGeometry } from '../models/stele.model';
import { Widget, WidgetDimensions } from '../models/widget.model';

export function cloneWidgetWithPosition(widget: Widget, cell: CellPosition): Widget {
  return new Widget(
    widget.id,
    widget.order,
    widget.geometry,
    widget.type,
    cell.columnIndex,
    cell.rowIndex,
  );
}

export function cloneWidgetWithSize(
  widget: Widget,
  geometry: WidgetGeometry,
  dims: WidgetDimensions,
): Widget {
  return new Widget(widget.id, widget.order, geometry, widget.type, dims.width, dims.height);
}

export function cloneWidgetWithOrder(widget: Widget, order: number): Widget {
  return new Widget(
    widget.id,
    order,
    widget.geometry,
    widget.type,
    widget.columnIndex,
    widget.rowIndex,
  );
}

export function sortWidgetsByOrder(widgets: Widget[]): Widget[] {
  return widgets.slice().sort((a: Widget, b: Widget) => a.order - b.order);
}

export function parseCssLength(value: string): number {
  const parsed: number = parseFloat(value || '');
  return Number.isFinite(parsed) ? parsed : 0;
}

export function parseFirstLengthToken(value: string | undefined): number {
  if (!value) {
    return 0;
  }
  return parseCssLength(value.split(' ')[0]);
}

export function newWidgetId(): string {
  return globalThis.crypto.randomUUID();
}

export function getWidgetGridStyle(widget: Widget): CssStyleMap {
  return {
    gridColumn: `${widget.columnIndex + 1} / span ${widget.width}`,
    gridRow: `${widget.rowIndex + 1} / span ${widget.height}`,
  };
}

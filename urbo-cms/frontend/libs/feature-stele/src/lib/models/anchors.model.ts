import { CellPosition } from './grid-layout.model';
import { Widget } from './widget.model';

export interface AnchoredWidgetsPartition {
  anchoredWidgets: Widget[];
  nonAnchoredWidgets: Widget[];
}

export class Anchors {
  constructor(private readonly map: Map<string, CellPosition>) {}

  has(id: string): boolean {
    return this.map.has(id);
  }

  get(id: string): CellPosition | undefined {
    return this.map.get(id);
  }

  updateAfterPlacement(widget: Widget, hasWidgetCollision: boolean): void {
    if (hasWidgetCollision) {
      this.map.delete(widget.id);
    } else {
      this.map.set(widget.id, {
        columnIndex: widget.columnIndex,
        rowIndex: widget.rowIndex,
      });
    }
  }

  categorizeWidgets(widgets: Widget[]): AnchoredWidgetsPartition {
    const anchoredWidgets: Widget[] = [];
    const nonAnchoredWidgets: Widget[] = [];
    for (const widget of widgets) {
      (this.map.has(widget.id) ? anchoredWidgets : nonAnchoredWidgets).push(widget);
    }
    return { anchoredWidgets, nonAnchoredWidgets };
  }

  updateFromWidgets(widgets: Widget[]): void {
    for (const widget of widgets) {
      if (this.map.has(widget.id)) {
        this.map.set(widget.id, {
          columnIndex: widget.columnIndex,
          rowIndex: widget.rowIndex,
        });
      }
    }
  }

  updateAfterResize(widget: Widget, isAnchoredWidget: boolean, adjustedColumnIndex: number): void {
    if (isAnchoredWidget) {
      this.map.set(widget.id, {
        columnIndex: adjustedColumnIndex,
        rowIndex: widget.rowIndex,
      });
    } else {
      this.map.delete(widget.id);
    }
  }

  toMap(): Map<string, CellPosition> {
    return this.map;
  }
}

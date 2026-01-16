import { CdkDragEnd, CdkDragMove, DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  inject,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { GridLayoutGeometry } from '../../../../models/grid-geometry.model';
import {
  CellPosition,
  CssStyleMap,
  WidgetPlacementPreview,
  WidgetSizeChangeEvent,
} from '../../../../models/grid-layout.model';
import { DenseGridLayoutConfiguration, WidgetGrid } from '../../../../models/grid-placement.model';
import { Widget } from '../../../../models/widget.model';
import { GridManagerService } from '../../../../services/grid-manager.service';
import { LayoutHelpersService } from '../../../../services/layout-helpers.service';
import { getWidgetGridStyle, sortWidgetsByOrder } from '../../../../utils/layout.utils';
import { WidgetSizeToolbarComponent } from './widget-size-toolbar/widget-size-toolbar.component';
import { DialogService } from 'primeng/dynamicdialog';
import { WidgetRegistryService } from '../../../../services/widget-registry.service';
import { WidgetConfiguration } from '../../../../models/stele.model';

@Component({
  selector: 'lib-widget-editor',
  imports: [CommonModule, DragDropModule, WidgetSizeToolbarComponent],
  templateUrl: './widget-editor.component.html',
  styleUrls: ['./widget-editor.component.scss'],
})
export class WidgetEditorComponent implements AfterViewInit {
  @Input({ required: true }) columnCount!: number;
  @Input({ required: true }) steleConfigurationId!: string;
  @Input() widgetConfigurations: WidgetConfiguration[] = [];

  private _widgets: Widget[] = [];
  @Input({ required: true })
  set widgets(value: Widget[]) {
    this._widgets = value;
    this.handleWidgetUpdates();
  }
  get widgets(): Widget[] {
    return this._widgets;
  }

  @Output() widgetListUpdate: EventEmitter<Widget[]> = new EventEmitter<Widget[]>();
  @Output() widgetRemoval: EventEmitter<string> = new EventEmitter<string>();
  @Output() widgetConfigurationUpdate: EventEmitter<{ widgetId: string; config: unknown }> =
    new EventEmitter<{ widgetId: string; config: unknown }>();

  @ViewChild('gridContainer', { static: false })
  gridContainer: ElementRef<HTMLElement> | undefined;

  placementPreview: WidgetPlacementPreview | null = null;
  anchoredWidgetPositions: Map<string, CellPosition> = new Map();

  private grid: GridLayoutGeometry = new GridLayoutGeometry(0, 0, 0, 0);
  private previousIds: Set<string> = new Set<string>();

  private readonly gridService = inject(GridManagerService);
  private readonly widgetRegistryService = inject(WidgetRegistryService);
  private readonly dialogService = inject(DialogService);

  @HostListener('window:resize')
  onWindowResize(): void {
    requestAnimationFrame(() => this.refreshSnapMetricsFromCss());
  }

  ngAfterViewInit(): void {
    requestAnimationFrame(() => this.refreshSnapMetricsFromCss());
  }

  configureWidget(widget: Widget, event?: Event): void {
    event?.stopPropagation();

    const configComponent = this.widgetRegistryService.getWidgetComponent(widget.type);

    if (!configComponent) {
      console.error(`No configuration component found for widget type: ${widget.type}`);
      return;
    }

    let existingFilter = '';
    if (this.widgetConfigurations.length > 0) {
      const widgetConfig = this.widgetConfigurations.find((config) => config.id === widget.id);
      if (widgetConfig) {
        existingFilter = widgetConfig.filter;
      }
    }

    const dialogRef = this.dialogService.open(configComponent, {
      header: `${widget.type} Konfiguration`,
      width: '700px',
      height: '80vh',
      modal: true,
      closable: true,
      data: {
        filter: existingFilter,
        steleConfigurationId: this.steleConfigurationId,
      },
    });

    dialogRef?.onClose.subscribe((filterString: string) => {
      if (filterString !== undefined) {
        this.widgetConfigurationUpdate.emit({
          widgetId: widget.id,
          config: filterString,
        });
      }
    });
  }

  hasConfigComponent(type: string | null | undefined): boolean {
    return !!this.widgetRegistryService.getWidgetComponent(type);
  }

  private handleWidgetUpdates(): void {
    const currentIds: Set<string> = GridManagerService.collectCurrentWidgetIds(this.widgets);
    if (this.isFirstWidgetBatch(currentIds)) {
      this.initializeLayoutForFirstBatch(currentIds);
      return;
    }
    const { addedIds, removedIds } = GridManagerService.determineWidgetIdUpdates(
      currentIds,
      this.previousIds,
    );
    this.updateWidgetLayout(addedIds, removedIds);
    this.previousIds = currentIds;
  }

  private updateWidgetLayout(addedIds: string[], removedIds: string[]): void {
    if (removedIds.length) {
      this.removeWidgetAnchors(removedIds);
    }
    if (addedIds.length) {
      this.applyLayoutForAddedWidgets(addedIds);
    } else {
      this.updateLayout(sortWidgetsByOrder(this.widgets));
    }
  }

  private applyLayoutForAddedWidgets(addedIds: string[]): void {
    const anchorsSnapshot: Map<string, CellPosition> = this.snapshotAnchorsExcluding(addedIds);
    const priorityWidgetId: string = addedIds[addedIds.length - 1];
    const sortedWidgets: Widget[] = sortWidgetsByOrder(this.widgets);
    this.updateLayout(sortedWidgets, priorityWidgetId, undefined, anchorsSnapshot);
  }

  private isFirstWidgetBatch(currentIds: Set<string>): boolean {
    return this.previousIds.size === 0 && !!currentIds.size;
  }

  private initializeLayoutForFirstBatch(currentIds: Set<string>): void {
    this._widgets = this.gridService.initializeGridLayout(this.widgets, this.columnCount);
    this.widgetListUpdate.emit([...this.widgets]);
    this.previousIds = currentIds;
  }

  private removeWidgetAnchors(ids: string[]): void {
    for (const id of ids) {
      this.anchoredWidgetPositions.delete(id);
    }
  }

  private snapshotAnchorsExcluding(excludedIds: string[]): Map<string, CellPosition> {
    const excludedIDSet: Set<string> = new Set(excludedIds);
    const snapshot: Map<string, CellPosition> = new Map(this.anchoredWidgetPositions);
    for (const widget of this.widgets) {
      if (!excludedIDSet.has(widget.id)) {
        snapshot.set(widget.id, { columnIndex: widget.columnIndex, rowIndex: widget.rowIndex });
      }
    }
    return snapshot;
  }

  onDragEnd(event: CdkDragEnd, widget: Widget): void {
    this.refreshSnapMetricsFromCss();
    const targetCell: CellPosition = this.getSnappedDropCell(event, widget);
    if (this.isDropInOriginalCellPosition(widget, targetCell)) {
      this.resetDragItemToInitialPosition(event);
      this.placementPreview = null;
      return;
    }
    this.anchoredWidgetPositions.set(widget.id, targetCell);
    const sortedWidgets: Widget[] = sortWidgetsByOrder(this.widgets);
    this.updateLayout(sortedWidgets, widget.id);
    this.resetDragItemToInitialPosition(event);
    this.placementPreview = null;
  }

  onDragMove(event: CdkDragMove, widget: Widget): void {
    this.refreshSnapMetricsFromCss();
    const grid: HTMLElement | undefined = this.gridContainer?.nativeElement;
    if (!grid) {
      return;
    }
    const gridRect: DOMRect = grid.getBoundingClientRect();
    this.placementPreview = this.constructPlacementPreview(widget, gridRect, event);
  }

  private constructPlacementPreview(
    widget: Widget,
    gridRect: DOMRect,
    event: CdkDragMove,
  ): WidgetPlacementPreview {
    const element: HTMLElement = event.source.element.nativeElement;
    const widgetRect: DOMRect = element.getBoundingClientRect();
    const cell: CellPosition = this.grid.determineNearestCellForDrop(
      gridRect,
      widgetRect,
      widget,
      this.columnCount,
    );
    return {
      columnIndex: cell.columnIndex,
      rowIndex: cell.rowIndex,
      width: widget.width,
      height: widget.height,
    };
  }

  updateLayout(
    sortedWidgets: Widget[],
    priorityWidgetId?: string,
    preferredCell?: CellPosition,
    anchorsOverride?: Map<string, CellPosition>,
  ): void {
    const anchors: Map<string, CellPosition> = anchorsOverride ?? this.anchoredWidgetPositions;
    const configuration: DenseGridLayoutConfiguration = LayoutHelpersService.buildLayoutConfig(
      sortedWidgets,
      anchors,
      priorityWidgetId,
      preferredCell,
    );
    const widgetGrid: WidgetGrid = this.gridService.computeDenseGridLayout(
      configuration,
      this.columnCount,
    );
    this._widgets = widgetGrid.widgets;
    this.anchoredWidgetPositions = widgetGrid.anchors;
    this.widgetListUpdate.emit([...this.widgets]);
  }

  private isDropInOriginalCellPosition(widget: Widget, targetCell: CellPosition): boolean {
    return targetCell.columnIndex === widget.columnIndex && targetCell.rowIndex === widget.rowIndex;
  }

  private resetDragItemToInitialPosition(event: CdkDragEnd): void {
    event.source.reset();
  }

  getWidgetGridStyle(widget: Widget): CssStyleMap {
    return getWidgetGridStyle(widget);
  }

  constructPreviewGridStyle(): CssStyleMap {
    return LayoutHelpersService.constructPreviewGridStyle(this.placementPreview);
  }

  private getSnappedDropCell(event: CdkDragEnd, widget: Widget): CellPosition {
    const grid: HTMLElement | undefined = this.gridContainer?.nativeElement;
    if (!grid) {
      return { columnIndex: widget.columnIndex, rowIndex: widget.rowIndex };
    }
    const gridRect: DOMRect = grid.getBoundingClientRect();
    const widgetRect: DOMRect = this.getDraggedWidgetRect(event);
    return this.grid.determineNearestCellForDrop(gridRect, widgetRect, widget, this.columnCount);
  }

  private getDraggedWidgetRect(event: CdkDragEnd): DOMRect {
    const element: HTMLElement = event.source.element.nativeElement;
    return element.getBoundingClientRect();
  }

  private refreshSnapMetricsFromCss(): void {
    const element: HTMLElement | undefined = this.gridContainer?.nativeElement;
    if (!element) {
      return;
    }
    this.grid = GridLayoutGeometry.fromComputedStyle(element);
  }

  triggerWidgetRemoval(widget: Widget, event?: Event): void {
    event?.stopPropagation();
    this.widgetRemoval.emit(widget.id);
  }

  get gridTemplateColumns(): string {
    return `repeat(${this.columnCount}, var(--cell-x))`;
  }

  updateLayoutAfterWidgetResize(event: WidgetSizeChangeEvent, widgetId: string): void {
    this.updateLayout(
      event.sortedWidgets,
      widgetId,
      event.preferredCell,
      event.anchoredWidgetPositions,
    );
  }
}

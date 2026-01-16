import { inject, Injectable } from '@angular/core';
import { CellPosition, Grid } from '../models/grid-layout.model';
import {
  DenseGridLayoutConfiguration,
  PriorityWidgetPlacement,
  WidgetGrid,
} from '../models/grid-placement.model';
import { WidgetConfiguration } from '../models/stele.model';
import { Widget } from '../models/widget.model';
import { AnchorPlacementService } from './anchor-placement.service';
import { GridOccupancyService } from './grid-occupancy.service';
import { LayoutHelpersService } from './layout-helpers.service';
import { NonAnchoredPlacementService } from './non-anchored-placement.service';

@Injectable({ providedIn: 'root' })
export class GridManagerService {
  private readonly anchorPlacementService = inject(AnchorPlacementService);
  private readonly nonAnchoredPlacementService = inject(NonAnchoredPlacementService);
  private readonly gridOccupancyService = inject(GridOccupancyService);
  private readonly layoutHelpersService = inject(LayoutHelpersService);

  initializeGridLayout(widgets: Widget[], maxColumns: number): Widget[] {
    const grid: Grid = this.gridOccupancyService.createEmptyGrid();
    const widgetList: Widget[] = this.layoutHelpersService.arrangeWidgetsStartingFromTopLeft(
      widgets,
      maxColumns,
      grid,
    );
    const stackedWidgets: Widget[] = this.layoutHelpersService.stackWidgetsportraitly(
      widgetList,
      maxColumns,
    );
    return this.layoutHelpersService.cloneWidgetsWithVisualOrder(stackedWidgets);
  }

  computeDenseGridLayout(
    layoutConfig: DenseGridLayoutConfiguration,
    maxColumns: number,
  ): WidgetGrid {
    const { sortedWidgets, priorityWidgetId, preferredCell } = layoutConfig;
    const anchors: Map<string, CellPosition> = new Map<string, CellPosition>(layoutConfig.anchors);
    const grid: Grid = this.gridOccupancyService.createEmptyGrid();
    const { anchoredWidgets, nonAnchoredWidgets } =
      this.anchorPlacementService.categorizeWidgetsByAnchoredStatus(sortedWidgets, anchors);
    const anchoredPlacedWidgets: Widget[] = this.anchorPlacementService.placeAnchors({
      anchoredWidgets,
      anchors,
      grid,
      maxColumns,
      priorityWidgetId,
    });
    const priorityPlacement: PriorityWidgetPlacement | undefined =
      this.layoutHelpersService.buildPriorityPlacement(priorityWidgetId, preferredCell, anchors);
    const nonAnchoredPlacedWidgets: Widget[] =
      this.nonAnchoredPlacementService.positionNonAnchoredWidgets({
        nonAnchoredWidgets,
        grid,
        maxColumns,
        priorityPlacement,
      });
    return this.processAndFinalizeWidgetGrid(
      anchoredPlacedWidgets,
      nonAnchoredPlacedWidgets,
      maxColumns,
      anchors,
    );
  }

  private processAndFinalizeWidgetGrid(
    anchoredPlacedWidgets: Widget[],
    nonAnchoredPlacedWidgets: Widget[],
    maxColumns: number,
    anchors: Map<string, CellPosition>,
  ): WidgetGrid {
    const allWidgets: Widget[] = [...anchoredPlacedWidgets, ...nonAnchoredPlacedWidgets];
    const organizedWidgets: Widget[] = this.layoutHelpersService.stackWidgetsportraitly(
      allWidgets,
      maxColumns,
    );
    this.anchorPlacementService.updateAnchorPositions(organizedWidgets, anchors);
    return {
      widgets: this.layoutHelpersService.cloneWidgetsWithVisualOrder(organizedWidgets),
      anchors,
    };
  }

  public static collectCurrentWidgetIds(widgets: Widget[]): Set<string> {
    return new Set(widgets.map((widget: Widget) => widget.id));
  }

  public static determineWidgetIdUpdates(
    currentIds: Set<string>,
    previousIds: Set<string>,
  ): { addedIds: string[]; removedIds: string[] } {
    const addedIds: string[] = [...currentIds].filter((id: string) => !previousIds.has(id));
    const removedIds: string[] = [...previousIds].filter((id: string) => !currentIds.has(id));
    return { addedIds, removedIds };
  }

  public static mapWidgetConfigurationToWidgets(widgetConfig: WidgetConfiguration[]): Widget[] {
    return (
      widgetConfig
        .slice()
        .sort((a: WidgetConfiguration, b: WidgetConfiguration) => a.position - b.position)
        .map(
          (widget: WidgetConfiguration) =>
            new Widget(widget.id, widget.position, widget.geometry, widget.type, 0, 0),
        ) || []
    );
  }

  public static constructWidgetConfiguration(widget: Widget): WidgetConfiguration {
    return {
      id: widget.id,
      geometry: widget.geometry,
      position: widget.order,
      type: widget.type,
      filter: '',
    };
  }
}

import { EventEmitter, inject, Injectable } from '@angular/core';
import * as maplibregl from 'maplibre-gl';
import { BehaviorSubject } from 'rxjs';
import { MapMode } from '../../models/map-mode.type';
import { MapService } from './map.service';
import { computeTopStripPadding } from './centering';
import { ModalBreakpointService } from '../modal-breakpoint/modal-breakpoint.service';

@Injectable({ providedIn: 'root' })
export class MapInteractionService {
  public mapInteracted = new EventEmitter<void>();
  filterInteracted = new EventEmitter<void>();
  resetMapView = new EventEmitter<void>();

  readonly mapReadyPromise: Promise<void>;
  private readonly _mode$ = new BehaviorSubject<MapMode>('normal');
  readonly mode$ = this._mode$.asObservable();

  private readonly filterEnabledSubject = new BehaviorSubject<boolean>(true);
  readonly filterEnabled$ = this.filterEnabledSubject.asObservable();

  private readonly modalBreakpointService: ModalBreakpointService = inject(ModalBreakpointService);

  constructor() {
    this.mapReadyPromise = new Promise((resolve) => {
      const checkMap = () => {
        const map = this.mapService.getMap();
        if (map && map?.loaded()) {
          resolve();
        } else {
          setTimeout(checkMap, 100);
        }
      };
      checkMap();
    });
  }

  private readonly mapService = inject(MapService);

  onMapClick(e: maplibregl.MapMouseEvent) {
    const map = this.mapService.getMap();
    const features = map.queryRenderedFeatures(e.point);
    const isOnMarker = features.some(
      (feature) => feature.layer && feature.layer.id === 'poi-markers',
    );

    if (!isOnMarker) {
      this.emitMapInteracted();
    }
  }

  emitMapInteracted() {
    this.mapInteracted.emit();
  }

  async flyToCenter(center: { lat: number; lon: number }): Promise<void> {
    const atMax = await this.modalBreakpointService.isAtMaxBreakpoint();

    this.mapService.getMap().flyTo({
      center,
      zoom: 15,
      speed: 1.2,
      essential: true,
      padding: { top: 0, bottom: 0, right: 0, left: 0 },
      offset: [0, atMax ? this.calculateExpandedModalOffset() : 0],
    });
  }

  async flyToPoi(coordinates: { lng: number; lat: number }): Promise<void> {
    await this.mapReadyPromise;
    const padding = computeTopStripPadding();

    this.mapService.getMap().flyTo({
      center: coordinates,
      animate: true,
      zoom: 18,
      speed: 1.2,
      essential: true,
      padding,
    });
  }

  calculateExpandedModalOffset(): number {
    const screenHeight = window.innerHeight;
    const modalHeight = screenHeight * 0.65;

    const screenCenter = screenHeight / 2;
    const desiredCenter = (screenHeight - modalHeight) / 2;

    return desiredCenter - screenCenter;
  }

  getMode(): MapMode {
    return this._mode$.value;
  }

  setMode(mode: MapMode): void {
    if (this._mode$.value === mode) return;
    this._mode$.next(mode);
  }

  setFilterEnabled(enabled: boolean): void {
    this.filterEnabledSubject.next(enabled);
  }

  enableFiltering(): void {
    this.setFilterEnabled(true);
  }

  disableFiltering(): void {
    this.setFilterEnabled(false);
  }
}

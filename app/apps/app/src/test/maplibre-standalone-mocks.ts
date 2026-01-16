/* eslint-disable @typescript-eslint/no-explicit-any */
import { Component, Directive, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mgl-map',
  standalone: true,
  template: '<ng-content></ng-content>',
})
export class MockMapComponent {
  @Input() style: any;
  @Input() attributionControl: any;
  @Input() zoom: number | number[] | undefined;
  @Input() center: [number, number] | undefined;

  @Output() mapLoad = new EventEmitter<any>();
  @Output() mapError = new EventEmitter<any>();
}

@Component({
  selector: 'mgl-geojson-source',
  standalone: true,
  template: '<ng-content></ng-content>',
})
export class MockGeoJSONSourceComponent {
  @Input() id!: string;
  @Input() data: any;
}

@Component({
  selector: 'mgl-layer',
  standalone: true,
  template: '',
})
export class MockLayerComponent {
  @Input() id!: string;
  @Input() type!: string;
  @Input() source!: string;
  @Input() layout: any;
  @Input() paint: any;
}

@Component({
  selector: 'mgl-control',
  standalone: true,
  template: '',
})
export class MockControlComponent {
  @Input() showUserLocation?: boolean;
  @Input() trackUserLocation?: boolean;
}

@Directive({
  selector: '[mglGeolocate]',
  standalone: true,
})
export class MockGeolocateControlDirective {}

@Directive({
  selector: '[mglNavigation]',
  standalone: true,
})
export class MockNavigationControlDirective {}

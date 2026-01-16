import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgClass } from '@angular/common';
import { IconFontSize, IconType } from '@sw-code/urbo-ui';
import { Parking } from '../../models/parking.model';
import { ParkingStatusComponent } from '../status/parking-status.component';
import {
  determineStatusBackgroundClasses,
  determineBadgeStatus,
} from '../../shared/util/parking-status.util';
import { BadgeStatus } from '../../models/badge-status.enum';

@Component({
  selector: 'lib-parking-badge-container',
  templateUrl: './badge-container.component.html',
  styleUrls: ['./badge-container.component.scss'],
  imports: [TranslocoDirective, NgClass, ParkingStatusComponent],
})
export class BadgeContainerComponent implements OnInit, OnChanges {
  @Input({ required: true }) parking!: Parking;
  status: BadgeStatus = BadgeStatus.Unknown;
  protected readonly iconFontSize = IconFontSize;
  protected readonly iconType = IconType;

  ngOnInit() {
    this.updateStatusAndSpots();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['parking']) {
      this.updateStatusAndSpots();
    }
  }

  private updateStatusAndSpots(): void {
    this.status = determineBadgeStatus(this.parking.parkingCapacityRemaining, this.parking.status);
  }

  get backgroundClasses(): Record<string, boolean> {
    return determineStatusBackgroundClasses(this.parking.smart, this.status);
  }
}

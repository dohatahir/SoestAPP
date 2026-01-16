import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { IonCol } from '@ionic/angular/standalone';
import {
  GeneralIconComponent,
  IconColor,
  IconFontSize,
  IconType,
  TimeFormatPipe,
} from '@sw-code/urbo-ui';
import { Parking } from '../../models/parking.model';
import { determineBadgeStatus, willCloseSoon } from '../../shared/util/parking-status.util';
import { BadgeStatus } from '../../models/badge-status.enum';

@Component({
  selector: 'lib-parking-status',
  templateUrl: './parking-status.component.html',
  styleUrls: ['./parking-status.component.scss'],
  imports: [TranslocoDirective, IonCol, GeneralIconComponent, TimeFormatPipe],
})
export class ParkingStatusComponent implements OnInit, OnChanges {
  @Input({ required: true }) parking!: Parking;

  status: BadgeStatus = BadgeStatus.Unknown;

  protected readonly BadgeStatus = BadgeStatus;
  protected readonly IconColor = IconColor;
  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;
  protected readonly willCloseSoon = willCloseSoon;

  ngOnInit() {
    this.updateStatusAndSpots();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['parking'] && this.parking) {
      this.updateStatusAndSpots();
    }
  }

  private updateStatusAndSpots(): void {
    this.status = determineBadgeStatus(this.parking.parkingCapacityRemaining, this.parking.status);
  }
}

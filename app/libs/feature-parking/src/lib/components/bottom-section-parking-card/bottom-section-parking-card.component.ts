import {
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { IonRow } from '@ionic/angular/standalone';
import {
  GeneralIconComponent,
  IconColor,
  IconFontSize,
  IconFontWeight,
  IconType,
} from '@sw-code/urbo-ui';
import { ParkingWithDistance, SpecialCapacityMeta } from '../../models/parking.model';
import { NgClass } from '@angular/common';
import { ParkingStatusComponent } from '../status/parking-status.component';
import {
  determineBadgeStatus,
  determineStatusBackgroundClasses,
  SPECIAL_CAPACITY_META,
} from '../../shared/util/parking-status.util';
import { BadgeStatus } from '../../models/badge-status.enum';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'lib-bottom-section-parking-card',
  templateUrl: './bottom-section-parking-card.component.html',
  styleUrls: ['./bottom-section-parking-card.component.scss'],
  imports: [IonRow, GeneralIconComponent, NgClass, ParkingStatusComponent, TranslocoDirective],
})
export class BottomSectionParkingCardComponent implements OnChanges, OnInit {
  @Input({ required: true }) parkingArea!: ParkingWithDistance;
  @Input() isForYouFeed: boolean = false;

  status: BadgeStatus = BadgeStatus.Unknown;

  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;
  protected readonly iconFontWeight = IconFontWeight;
  protected readonly iconColor = IconColor;

  private readonly translateService = inject(TranslocoService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly colorMap: Record<SpecialCapacityMeta['key'], IconColor> = {
    accessible: IconColor.accentBlue,
    eCharging: IconColor.accentIllustrationGlow,
    family: IconColor.secondaryForeground,
  };

  public specialCapacityItems: Array<SpecialCapacityMeta & { count: number; color: IconColor }> =
    [];
  public specialCapsText = '';

  ngOnInit() {
    this.updateAll();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['parkingArea'] && this.parkingArea) {
      this.updateAll();
    }
  }

  private updateAll() {
    this.updateStatusAndSpots();
    this.updateSpecialCaps();
    this.cdr.markForCheck();
  }

  private updateSpecialCaps() {
    const sc = this.parkingArea.area.specialCapacity;
    if (!sc) {
      this.specialCapacityItems = [];
      this.specialCapsText = '';
      return;
    }
    const items = SPECIAL_CAPACITY_META.map((m) => ({
      ...m,
      count: sc[m.key] ?? 0,
      color: this.colorMap[m.key],
    })).filter((i) => i.count > 0);

    this.specialCapacityItems = items;
    this.specialCapsText = items.map((i) => this.translateService.translate(i.labelKey)).join(', ');
  }

  private updateStatusAndSpots(): void {
    if (!this.parkingArea?.area) {
      this.status = BadgeStatus.Disturbance;
      return;
    }
    this.status = determineBadgeStatus(
      this.parkingArea.area.parkingCapacityRemaining,
      this.parkingArea.area.status,
    );
  }

  get backgroundClasses(): Record<string, boolean> {
    return determineStatusBackgroundClasses(this.parkingArea.area.smart, this.status);
  }
}

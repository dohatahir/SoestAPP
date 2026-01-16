import { Component, inject, Input, OnInit } from '@angular/core';
import { isToday, isTomorrow } from 'date-fns';
import { TranslocoDirective } from '@jsverse/transloco';
import { IonCard } from '@ionic/angular/standalone';
import { NgStyle } from '@angular/common';
import {
  GeneralIconComponent,
  IconColor,
  IconFontSize,
  LocalizedFormatDistanceTimePipePipe,
  LocalizedWeekDayPipe,
} from '@sw-code/urbo-ui';
import { WasteFeedItem } from '../../models/WasteFeedItem';
import { WasteDate } from '../../models/waste-date.model';
import { WasteService } from '../../services/waste.service';
import { AbstractFeedCardComponent, DesignConfigService } from '@sw-code/urbo-core';
import { WasteIconComponent } from '../waste-icon/waste-icon.component';
import { FEATURE_WASTE_CONFIG } from '../../feature-waste.module';
import { FeatureWasteConfig } from '../../models/feature-waste-config.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'lib-waste-bin-card',
  templateUrl: './waste-bin-card.component.html',
  styleUrls: ['./waste-bin-card.component.scss'],
  imports: [
    TranslocoDirective,
    IonCard,
    NgStyle,
    LocalizedWeekDayPipe,
    LocalizedFormatDistanceTimePipePipe,
    WasteIconComponent,
    GeneralIconComponent,
    RouterLink,
  ],
})
export class WasteBinCardComponent
  extends AbstractFeedCardComponent<WasteFeedItem>
  implements OnInit
{
  @Input({ required: true }) wasteDate!: WasteDate;
  @Input({ required: true }) nextCollectionDate = '';
  @Input() elevation: 'subtle-elevation' | 'strong-elevation' = 'subtle-elevation';
  @Input() routeToModule = false;
  protected readonly iconColor = IconColor;
  protected readonly iconFontSize = IconFontSize;
  private readonly wasteService = inject(WasteService);
  private readonly themeService = inject(DesignConfigService);
  readonly config: FeatureWasteConfig | null = inject(FEATURE_WASTE_CONFIG, { optional: true });

  constructor() {
    super();
  }

  ngOnInit() {
    if (this.feedItem) {
      this.wasteDate = this.feedItem?.wasteDate;
      this.nextCollectionDate = this.feedItem?.nextCollectionDate;
    }
  }

  get isCollectionTomorrow(): boolean {
    return isTomorrow(this.wasteDate.date);
  }

  get isCollectionToday(): boolean {
    return isToday(this.wasteDate.date);
  }

  get localizedDistanceUntilNextPickup(): number {
    return this.wasteService.localizedDistanceUntilNextPickup(
      this.nextCollectionDate,
      this.wasteDate,
    );
  }

  get backgroundColor(): string {
    return this.themeService.getColors().waste?.background[this.wasteDate.wasteType] || '#000';
  }
}

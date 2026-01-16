import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  IonCard,
  IonCardTitle,
  IonGrid,
  IonRouterLinkWithHref,
  IonRow,
} from '@ionic/angular/standalone';
import { ParkingFeedItem } from '../../models/parking-feed-item';
import { ParkingWithDistance } from '../../models/parking.model';
import { AbstractFeedCardComponent } from '@sw-code/urbo-core';
import { BottomSectionParkingCardComponent } from '../bottom-section-parking-card/bottom-section-parking-card.component';
import { DistanceFormatPipe, IconFontSize, IconType, UnitTranslationPipe } from '@sw-code/urbo-ui';
import { TranslocoDirective } from '@jsverse/transloco';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'lib-parking-card-for-you',
  templateUrl: './parking-card-for-you.component.html',
  styleUrls: ['./parking-card-for-you.component.scss'],
  imports: [
    IonCard,
    IonGrid,
    IonRow,
    IonCardTitle,
    BottomSectionParkingCardComponent,
    DistanceFormatPipe,
    TranslocoDirective,
    RouterLink,
    IonRouterLinkWithHref,
    UnitTranslationPipe,
  ],
})
export class ParkingCardForYouComponent
  extends AbstractFeedCardComponent<ParkingFeedItem>
  implements OnInit
{
  @Input({ required: true }) parkingArea!: ParkingWithDistance;
  @Input() routeToModule: boolean = true;
  @Output() favoriteChanged: EventEmitter<null> = new EventEmitter();

  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;

  ngOnInit() {
    if (this.feedItem) {
      this.parkingArea = this.feedItem?.parkingWithDistance;
    }
  }
}

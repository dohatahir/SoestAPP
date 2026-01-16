import { Component } from '@angular/core';
import { IonCol, IonGrid, IonRow, IonSkeletonText } from '@ionic/angular/standalone';

@Component({
  selector: 'lib-event-details-skeleton',
  templateUrl: './event-details-skeleton.component.html',
  styleUrls: ['./event-details-skeleton.component.scss'],
  imports: [IonGrid, IonRow, IonCol, IonSkeletonText],
})
export class EventDetailsSkeletonComponent {}

import { Component } from '@angular/core';
import { IonCol, IonRow, IonSkeletonText } from '@ionic/angular/standalone';

@Component({
  selector: 'lib-map-details-skeleton',
  templateUrl: './map-details-skeleton.component.html',
  styleUrls: ['./map-details-skeleton.component.scss'],
  imports: [IonSkeletonText, IonRow, IonCol],
})
export class MapDetailsSkeletonComponent {}

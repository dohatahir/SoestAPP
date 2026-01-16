import { Component, Input } from '@angular/core';
import { IonSkeletonText } from '@ionic/angular/standalone';

@Component({
  selector: 'lib-citizen-service-menu-skeleton',
  templateUrl: './citizen-service-menu-skeleton.component.html',
  styleUrls: ['citizen-service-menu-skeleton.component.scss'],
  imports: [IonSkeletonText],
})
export class CitizenServiceMenuSkeletonComponent {
  @Input({ required: true }) skeletonCount!: number;
}

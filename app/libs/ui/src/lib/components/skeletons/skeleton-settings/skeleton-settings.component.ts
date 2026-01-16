import { Component, Input } from '@angular/core';

import { IonSkeletonText } from '@ionic/angular/standalone';

@Component({
  selector: 'lib-skeleton-settings',
  templateUrl: './skeleton-settings.component.html',
  styleUrls: ['./skeleton-settings.component.scss'],
  imports: [IonSkeletonText],
})
export class SkeletonSettingsComponent {
  @Input() skeletonCount = 5;
}

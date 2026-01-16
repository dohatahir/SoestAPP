import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { IonCol, IonRow } from '@ionic/angular/standalone';

@Component({
  selector: 'lib-esg-banner',
  templateUrl: './esg-banner.component.html',
  styleUrls: ['./esg-banner.component.scss'],
  imports: [TranslocoDirective, IonCol, IonRow],
})
export class EsgBannerComponent {}

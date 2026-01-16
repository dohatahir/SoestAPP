import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ContentCardComponent } from '@sw-code/urbo-ui';

@Component({
  selector: 'lib-funfair-map-card',
  templateUrl: './funfair-map-card.component.html',
  styleUrls: ['./funfair-map-card.component.scss'],
  imports: [TranslocoDirective, ContentCardComponent],
})
export class FunfairMapCardComponent {}

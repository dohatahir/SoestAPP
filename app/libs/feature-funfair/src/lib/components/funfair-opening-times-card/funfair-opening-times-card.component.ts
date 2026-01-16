import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { FUNFAIR_CONFIG, FunfairConfig } from '../../funfair-tokens';
import { FunfairOpeningHours } from '../../models/funfair-opening-hours.model';

@Component({
  selector: 'lib-funfair-opening-times-card',
  templateUrl: './funfair-opening-times-card.component.html',
  styleUrls: ['funfair-opening-times-card.component.scss'],
  imports: [TranslocoDirective],
})
export class FunfairOpeningTimesCardComponent {
  private readonly funfairConfig: FunfairConfig = inject(FUNFAIR_CONFIG);

  openingTimes: FunfairOpeningHours = this.funfairConfig.openingHours;
}

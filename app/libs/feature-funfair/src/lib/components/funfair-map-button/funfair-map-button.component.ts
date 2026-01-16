import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'lib-funfair-map-button',
  template: `
    <button
      *transloco="let t; scope: 'feature_funfair'"
      class="change-mode-button"
      [attr.aria-label]="t('feature_funfair.map.chips.funfair_plan')">
      <div class="button-state">
        <div class="button-state-text">{{ t('feature_funfair.map.chips.funfair_plan') }}</div>
      </div>
    </button>
  `,
  styleUrls: ['./funfair-map-button.component.scss'],
  imports: [TranslocoDirective],
})
export class FunfairMapButtonComponent {}

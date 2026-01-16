import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  CustomButtonColorScheme,
  CustomButtonType,
  GeneralIconComponent,
  IconFontSize,
  IconType,
} from '@sw-code/urbo-ui';
import { FUNFAIR_CONFIG, FunfairConfig } from '../../funfair-tokens';

@Component({
  selector: 'lib-funfair-disclaimer-card',
  templateUrl: './funfair-disclaimer-card.component.html',
  styleUrls: ['funfair-disclaimer-card.component.scss'],
  imports: [TranslocoDirective, GeneralIconComponent],
})
export class FunfairDisclaimerCardComponent {
  private readonly funfairConfig: FunfairConfig = inject(FUNFAIR_CONFIG);

  protected readonly customButtonType = CustomButtonType;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;
  protected readonly disclaimer = this.funfairConfig.disclaimer;
}

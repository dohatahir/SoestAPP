import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  CustomButtonColorScheme,
  CustomButtonType,
  CustomVerticalButtonComponent,
} from '@sw-code/urbo-ui';
import { FUNFAIR_CONFIG, FunfairConfig } from '../../funfair-tokens';
import { FunfairPoweredByContent } from '../../models/funfair-powered-by.model';

@Component({
  selector: 'lib-funfair-powered-by-card',
  templateUrl: './funfair-powered-by-card.component.html',
  styleUrls: ['funfair-powered-by-card.component.scss'],
  imports: [TranslocoDirective, CustomVerticalButtonComponent],
})
export class FunfairPoweredByCardComponent {
  private readonly funfairConfig: FunfairConfig = inject(FUNFAIR_CONFIG);
  poweredByContent: FunfairPoweredByContent = this.funfairConfig.poweredBy;
  protected readonly customButtonType = CustomButtonType;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;

  protected tryParseHostname(link: string) {
    try {
      const url = new URL(link.startsWith('http') ? link : `https://${link}`);
      const hostname = url.hostname;
      return hostname.startsWith('www.') ? hostname.substring(4) : hostname;
    } catch {
      return link;
    }
  }
}

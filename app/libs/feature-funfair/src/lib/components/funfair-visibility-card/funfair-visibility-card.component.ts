import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CustomButtonColorScheme, CustomHorizontalButtonComponent } from '@sw-code/urbo-ui';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'lib-funfair-visibility-card',
  templateUrl: './funfair-visibility-card.component.html',
  styleUrls: ['./funfair-visibility-card.component.scss'],
  imports: [TranslocoDirective, CustomHorizontalButtonComponent],
})
export class FunfairVisibilityCardComponent {
  private readonly router = inject(Router);
  protected readonly customButtonColorScheme = CustomButtonColorScheme;

  async navigateToForyouSettings() {
    await this.router.navigate(['/for-you/settings/module-preferences']);
  }
}

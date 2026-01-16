import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  CustomButtonColorScheme,
  CustomButtonType,
  CustomVerticalButtonComponent,
} from '@sw-code/urbo-ui';
import { IonRow } from '@ionic/angular/standalone';
import { environment } from '../../environments/environment';

@Component({
  selector: 'lib-external-poll',
  template: `
    <ion-row class="flex-list-minor" *transloco="let t">
      <div class="flex-list-lines">
        <div class="header-section">
          {{ t('external_poll.title') }}
        </div>
        <div class="subheader-section">
          {{ t('external_poll.description') }}
        </div>
      </div>
      <lib-custom-vertical-button
        [buttonType]="customButtonType.link"
        [colorScheme]="customButtonColorScheme.main"
        [externalUrl]="externalPollUrl"
        [startIcon]="'arrow_forward'"
        [title]="t('external_poll.button')"
        class="custom-vertical-button"></lib-custom-vertical-button>
    </ion-row>
  `,
  styles: [
    `
      .header-section {
        color: var(--Main-Foreground);
        font-size: 1.5rem;
        font-weight: 600;
      }

      .subheader-section {
        color: var(--Main-Foreground);
        font-size: 0.9375rem;
        font-weight: 400;
      }
    `,
  ],
  imports: [TranslocoDirective, CustomVerticalButtonComponent, IonRow],
  standalone: true,
})
export class ExternalPollComponent {
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
  protected readonly externalPollUrl = environment.externalPollUrl;
}

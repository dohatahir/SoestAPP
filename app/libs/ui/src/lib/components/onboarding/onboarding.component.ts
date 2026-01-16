import { Component, Input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { IonText } from '@ionic/angular/standalone';

import { CustomSelectableIconTextButtonComponent } from '../custom-selectable-icon-text-button/custom-selectable-icon-text-button.component';
import { OnboardingButton } from './onboarding-button.interface';
import { ModuleInfo } from '@sw-code/urbo-core';

@Component({
  selector: 'lib-onboarding',
  templateUrl: './onboarding.component.html',
  styleUrls: ['./onboarding.component.scss'],
  imports: [TranslocoDirective, IonText, CustomSelectableIconTextButtonComponent],
})
export class OnboardingComponent {
  @Input() imageUrl = '';
  @Input() title = '';
  @Input() content = '';
  @Input() moreContent?: string;
  @Input() moduleInfo?: ModuleInfo;
  @Input() buttons: OnboardingButton[] = [];

  selectButton(index: number) {
    this.buttons = this.buttons.map((button, i) => ({
      ...button,
      selected: i === index,
    }));
    void this.buttons[index].action();
  }
}

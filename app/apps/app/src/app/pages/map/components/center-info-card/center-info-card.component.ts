import { Component, EventEmitter, Output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  CustomButtonColorScheme,
  CustomButtonType,
  CustomVerticalButtonComponent,
} from '@sw-code/urbo-ui';

@Component({
  selector: 'app-center-info-card',
  templateUrl: './center-info-card.component.html',
  styleUrls: ['./center-info-card.component.scss'],
  imports: [TranslocoDirective, CustomVerticalButtonComponent],
})
export class CenterInfoCardComponent {
  @Output() buttonClick = new EventEmitter<MouseEvent>();
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
}

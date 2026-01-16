import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  CustomButtonColorScheme,
  CustomButtonType,
} from '../../enums/custom-button-schemes.types.enum';
import { CustomVerticalButtonComponent } from '../custom-vertical-button/custom-vertical-button.component';

@Component({
  selector: 'lib-map-navigation-card',
  templateUrl: './map-navigation-card.component.html',
  styleUrls: ['./map-navigation-card.component.scss'],
  imports: [TranslocoDirective, CustomVerticalButtonComponent],
})
export class MapNavigationCardComponent {
  @Input() content = { title: '', description: '' };
  @Output() buttonClick = new EventEmitter<MouseEvent>();

  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
}

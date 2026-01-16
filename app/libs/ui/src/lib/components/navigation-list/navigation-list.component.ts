import { Component, Input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NavigationListData } from './navigation-list-data.model';
import { IconColor, IconFontSize, IconType } from '../../enums/custom-icon.enums';
import { CustomHorizontalButtonComponent } from '../custom-horizontal-button/custom-horizontal-button.component';

@Component({
  selector: 'lib-shared-navigation-list',
  templateUrl: './navigation-list.component.html',
  styleUrls: ['./navigation-list.component.scss'],
  imports: [TranslocoDirective, CustomHorizontalButtonComponent],
})
export class NavigationListComponent {
  @Input() menuItemGroups: NavigationListData[] = [];
  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;
  protected readonly iconColor = IconColor;
}

import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  ViewTransitionChildDirective,
  ViewTransitionDirective,
} from '../../directives/ionic-view-transition-strategy/view-transition.directive';
import { IconColor, IconFontSize } from '../../enums/custom-icon.enums';
import { GeneralIconComponent } from '../general-icon/general-icon.component';
import { NavigationListData } from '../navigation-list/navigation-list-data.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'lib-tile-grid',
  templateUrl: './tile-grid.component.html',
  styleUrls: ['./tile-grid.component.scss'],
  imports: [
    CommonModule,
    GeneralIconComponent,
    TranslocoDirective,
    RouterLink,
    ViewTransitionChildDirective,
    ViewTransitionDirective,
  ],
})
export class TileGridComponent {
  @Input() menuItemGroups: NavigationListData[] = [];
  protected readonly iconFontSize = IconFontSize;
  protected readonly iconColor = IconColor;
}

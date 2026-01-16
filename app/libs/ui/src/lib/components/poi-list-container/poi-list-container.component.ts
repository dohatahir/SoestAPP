import { Component, EventEmitter, Input, Output } from '@angular/core';
import { mainMapDistanceThresholds } from '@sw-code/urbo-core';
import { DistanceFormatPipe } from '../../pipes/distance/distance-format.pipe';
import { IconColor, IconFontSize, IconType } from '../../enums/custom-icon.enums';
import { GeneralIconComponent } from '../general-icon/general-icon.component';
import { UnitTranslationPipe } from '../../pipes/unit-translation/unit-translation.pipe';
import { CustomSelectableIconTextButtonComponent } from '../custom-selectable-icon-text-button/custom-selectable-icon-text-button.component';
import { SeparationLineComponent } from '../separation-line/separation-line.component';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'lib-poi-list-container',
  templateUrl: './poi-list-container.component.html',
  styleUrls: ['./poi-list-container.component.scss'],
  standalone: true,
  imports: [
    DistanceFormatPipe,
    GeneralIconComponent,
    UnitTranslationPipe,
    CustomSelectableIconTextButtonComponent,
    SeparationLineComponent,
    TranslocoDirective,
  ],
})
export class PoiListContainerComponent {
  @Input() title = '';
  @Input() distance?: number | null;
  @Input() iconKey?: string;
  @Input() street? = '';
  @Input() additionalInfo?: string;
  @Output() navigateMapClick = new EventEmitter<void>();
  @Output() detailsClick = new EventEmitter<void>();

  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;
  protected readonly iconColor = IconColor;

  getDistanceIcon(distance: number): string {
    if (distance <= mainMapDistanceThresholds.near) {
      return 'stat_1';
    }
    if (distance < mainMapDistanceThresholds.medium) {
      return 'stat_2';
    }
    return 'stat_3';
  }

  shouldShowStreet(): boolean {
    if (!this.street) return false;
    const trimmedStreet = this.street.trim().toLowerCase();
    const trimmedTitle = (this.title || '').trim().toLowerCase();
    return trimmedStreet !== '' && trimmedStreet !== 'n/a' && trimmedStreet !== trimmedTitle;
  }
}

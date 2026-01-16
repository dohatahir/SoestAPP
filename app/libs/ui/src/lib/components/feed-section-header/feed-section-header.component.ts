import { Component, EventEmitter, HostBinding, Input, Output } from '@angular/core';
import { GeneralIconComponent } from '../general-icon/general-icon.component';
import { TranslocoDirective } from '@jsverse/transloco';
import { IconColor, IconFontSize } from '../../enums/custom-icon.enums';
import { CustomHorizontalButtonComponent } from '../custom-horizontal-button/custom-horizontal-button.component';
import { CustomButtonColorScheme } from '../../enums/custom-button-schemes.types.enum';

export type FeedSectionHeaderType = 'primary' | 'secondary';

@Component({
  selector: 'lib-feed-section-header',
  imports: [GeneralIconComponent, TranslocoDirective, CustomHorizontalButtonComponent],
  templateUrl: './feed-section-header.component.html',
  styleUrl: './feed-section-header.component.scss',
})
export class FeedSectionHeaderComponent {
  @Input() iconName?: string;
  @Input() titleKey: string = 'for_you.your_day';
  @Input() descriptionKey: string = '';
  @Input() dataCy: string | null = 'feed-section-header';
  @Input() type: FeedSectionHeaderType = 'primary';
  @Input() showButton: boolean = false;
  @Input() buttonTitle: string = '';
  @Input() buttonEndIcon: string = '';
  @Input() buttonHref: string | undefined;
  @Input() buttonColorScheme: CustomButtonColorScheme = CustomButtonColorScheme.strong;
  @Output() buttonClick = new EventEmitter<MouseEvent>();

  @HostBinding('class') get hostClass(): string {
    return this.type;
  }

  get iconSize(): IconFontSize {
    return this.type === 'primary' ? IconFontSize.large : IconFontSize.medium;
  }

  get iconColor(): IconColor {
    return this.type === 'primary' ? IconColor.defaultInherit : IconColor.secondaryForeground;
  }

  isValidTranslationKey(key: string): boolean {
    const translocoKeyPattern = /^[a-zA-Z_][a-zA-Z0-9_]*(\.[a-zA-Z_][a-zA-Z0-9_]*)+$/;
    return translocoKeyPattern.test(key);
  }
}

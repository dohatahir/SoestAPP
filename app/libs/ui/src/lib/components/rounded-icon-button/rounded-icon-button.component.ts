import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgClass, NgStyle, NgTemplateOutlet } from '@angular/common';
import {
  CustomButtonBorderScheme,
  CustomButtonColorScheme,
  CustomButtonFontScheme,
  CustomButtonType,
} from '../../enums/custom-button-schemes.types.enum';

@Component({
  selector: 'lib-rounded-icon-button',
  templateUrl: './rounded-icon-button.component.html',
  styleUrls: ['./rounded-icon-button.component.scss'],
  imports: [NgClass, NgTemplateOutlet, NgStyle],
  standalone: true,
})
export class RoundedIconButtonComponent {
  @Input() title = '';
  @Input() colorScheme: CustomButtonColorScheme = CustomButtonColorScheme.inherit;
  @Input() borderScheme: CustomButtonBorderScheme = CustomButtonBorderScheme.transparentBorder;
  @Input() fontScheme: CustomButtonFontScheme = CustomButtonFontScheme.default;
  @Input() endIcon = '';
  @Input() startIconColor: 'red' | 'orange' | 'green' | 'main' | 'default' = 'default';
  @Input() startIconHexColor?: string;
  @Input() startIcon = '';
  @Input() buttonType: CustomButtonType = CustomButtonType.button;
  @Input() buttonHref?: string;
  @Input() fullWidth = true;
  @Input() noPadding = false;
  @Input() isFilledIcon = false;
  @Output() buttonClick = new EventEmitter<MouseEvent>();
  @Output() linkClick = new EventEmitter<MouseEvent>();
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonBorderScheme = CustomButtonBorderScheme;
  protected readonly customButtonType = CustomButtonType;
  protected readonly customButtonFontScheme = CustomButtonFontScheme;
  private static readonly HEX_RE = /^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/;

  get resolvedStartIconHexColor(): string | undefined {
    const c = this.startIconHexColor?.trim();
    return c && RoundedIconButtonComponent.HEX_RE.test(c) ? c : undefined;
  }

  getStartIconStyles(): Record<string, string> {
    return this.resolvedStartIconHexColor ? { color: this.resolvedStartIconHexColor } : {};
  }

  getStartIconClasses(): Record<string, boolean> {
    if (this.resolvedStartIconHexColor) return {};
    return {
      'icon-color-default': this.startIconColor === 'default',
      'icon-color-red': this.startIconColor === 'red',
      'icon-color-orange': this.startIconColor === 'orange',
      'icon-color-green': this.startIconColor === 'green',
      'icon-color-main': this.startIconColor === 'main',
    };
  }

  getButtonClasses() {
    return {
      'button-strong': this.colorScheme === this.customButtonColorScheme.strong,
      'button-hint-secondary': this.colorScheme === this.customButtonColorScheme.hintSecondary,
      'button-transparent': this.colorScheme === this.customButtonColorScheme.transparent,
      'button-info': this.colorScheme === this.customButtonColorScheme.info,
      'button-highlight': this.colorScheme === this.customButtonColorScheme.highlight,
      'button-hint-border': this.borderScheme === this.customButtonBorderScheme.hintBorder,
      'button-transparent-border':
        this.borderScheme === this.customButtonBorderScheme.transparentBorder,
      'button-accent-red': this.colorScheme === this.customButtonColorScheme.accentRed,
      'full-width': this.fullWidth,
      'no-padding': this.noPadding && this.buttonType === this.customButtonType.button,
      'add-gap': this.buttonType === this.customButtonType.link && !this.fullWidth,
    };
  }

  onLinkClick(event: MouseEvent): void {
    event.preventDefault();
    this.linkClick.emit(event);
  }

  isBlobUrl(url: string): boolean {
    return url.startsWith('blob:');
  }
}

import { NgClass, NgStyle, NgTemplateOutlet } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ViewTransitionChildDirective,
  ViewTransitionDirective,
} from '../../directives/ionic-view-transition-strategy/view-transition.directive';
import {
  CustomButtonColorScheme,
  CustomButtonColorSchemeString,
  CustomButtonType,
  CustomButtonTypeString,
} from '../../enums/custom-button-schemes.types.enum';
import { GeneralIconComponent } from '../general-icon/general-icon.component';
import { IconFontSize } from '../../enums/custom-icon.enums';

@Component({
  selector: 'lib-custom-horizontal-button',
  templateUrl: './custom-horizontal-button.component.html',
  styleUrls: ['./custom-horizontal-button.component.scss'],
  imports: [
    NgClass,
    NgTemplateOutlet,
    NgStyle,
    RouterLink,
    ViewTransitionDirective,
    ViewTransitionChildDirective,
    GeneralIconComponent,
  ],
  standalone: true,
})
export class CustomHorizontalButtonComponent {
  @Input() title = '';
  @Input() colorScheme: CustomButtonColorSchemeString = CustomButtonColorScheme.inherit;
  @Input() endIcon = '';
  @Input() startIconHexColor?: string;
  @Input() startIconColor: 'red' | 'orange' | 'green' | 'blue' | 'main' | 'default' = 'default';
  @Input() startIcon = '';
  @Input() buttonType: CustomButtonTypeString = CustomButtonType.button;
  @Input() buttonHref?: string;
  // eslint-disable-next-line
  @Input() params?: any[] | { [key: string]: any } | null = null;
  @Input() fullWidth = true;
  @Input() noPadding = false;
  @Input() isFilledIcon = false;
  @Output() buttonClick = new EventEmitter<MouseEvent>();
  @Output() linkClick = new EventEmitter<MouseEvent>();
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
  private static readonly HEX_RE = /^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/;

  getMaskedSvgStyle(iconUrl: string): Record<string, string> {
    const color = this.startIconHexColor ?? '#000';
    return {
      WebkitMaskImage: `url(${iconUrl})`,
      maskImage: `url(${iconUrl})`,
      WebkitMaskRepeat: 'no-repeat',
      maskRepeat: 'no-repeat',
      WebkitMaskPosition: 'center',
      maskPosition: 'center',
      WebkitMaskSize: '88%',
      maskSize: '88%',
      backgroundColor: color,
      width: '1.25rem',
      height: '1.25rem',
      display: 'inline-block',
    };
  }

  get resolvedStartIconHexColor(): string | undefined {
    const c = this.startIconHexColor?.trim();
    return c && CustomHorizontalButtonComponent.HEX_RE.test(c) ? c : undefined;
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
      'button-accent-red': this.colorScheme === this.customButtonColorScheme.accentRed,
      'full-width': this.fullWidth,
      'no-padding': this.noPadding && this.buttonType === this.customButtonType.button,
      'add-gap': this.buttonType === this.customButtonType.link && !this.fullWidth,
      'default-shadow': true,
    };
  }

  isBlobUrl(url: string): boolean {
    return url.startsWith('blob:');
  }

  protected readonly iconFontSize = IconFontSize;
}

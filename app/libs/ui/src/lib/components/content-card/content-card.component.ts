import { NgTemplateOutlet } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonRouterLinkWithHref } from '@ionic/angular/standalone';
import { DesignConfigService } from '@sw-code/urbo-core';
import {
  ViewTransitionChildDirective,
  ViewTransitionDirective,
} from '../../directives/ionic-view-transition-strategy/view-transition.directive';
import { IconColor, IconFontSize } from '../../enums/custom-icon.enums';
import { GeneralIconComponent } from '../general-icon/general-icon.component';

@Component({
  selector: 'lib-content-card',
  templateUrl: './content-card.component.html',
  styleUrls: ['./content-card.component.scss'],
  imports: [
    RouterLink,
    GeneralIconComponent,
    IonRouterLinkWithHref,
    NgTemplateOutlet,
    ViewTransitionDirective,
    ViewTransitionChildDirective,
  ],
})
export class ContentCardComponent {
  @Input({ required: true }) contentId!: string;
  @Input({ required: true }) title!: string;
  @Input() subtitle!: string;
  @Input() route!: string | string[] | null;
  @Input() routeQueryParams!: { [key: string]: string } | null;
  @Input() link!: string | null;
  @Input() imageUrl!: string | null;
  @Input() imageWidth!: number | null;
  @Input() imageHeight!: number | null;
  @Input() icon!: string | null;
  @Input() iconColor!: IconColor | null;
  @Input() iconBackgroundColor!: string | null;

  @Output() buttonClick: EventEmitter<void> = new EventEmitter<void>();

  private readonly themeService = inject(DesignConfigService);
  protected readonly iconSizes = IconFontSize;
  protected readonly iconColors = IconColor;

  get defaultImage(): string {
    return this.themeService.select({
      light: '/assets/default_image_light.svg',
      dark: '/assets/default_image_dark.svg',
    });
  }

  get elementId(): string {
    return (
      [`${this.route}`]
        .flat()
        .join('')
        .split(/(\/|,)/)
        .at(-1) || ''
    );
  }
}

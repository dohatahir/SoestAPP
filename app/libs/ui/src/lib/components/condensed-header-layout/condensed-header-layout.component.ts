import { AsyncPipe, Location, NgClass } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ScrollCustomEvent } from '@ionic/angular';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonRouterLinkWithHref,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DesignConfigService } from '@sw-code/urbo-core';
import {
  ViewTransitionChildDirective,
  ViewTransitionDirective,
} from '../../directives/ionic-view-transition-strategy/view-transition.directive';
import {
  CustomButtonColorScheme,
  CustomButtonType,
} from '../../enums/custom-button-schemes.types.enum';
import { IconColor, IconFontSize, IconType } from '../../enums/custom-icon.enums';
import { LocalizedTimeDistancePipePipe } from '../../pipes/localized-time-distance/localized-time-distance.pipe';
import { GeneralIconComponent } from '../general-icon/general-icon.component';
import { HEADER_LOGO_SRC } from './condensed-header-logo.token';

@Component({
  selector: 'lib-condensed-header-layout',
  templateUrl: './condensed-header-layout.component.html',
  styleUrls: ['./condensed-header-layout.component.scss'],
  imports: [
    TranslocoDirective,
    IonHeader,
    NgClass,
    IonToolbar,
    IonButtons,
    IonButton,
    GeneralIconComponent,
    IonBackButton,
    IonTitle,
    IonRouterLinkWithHref,
    RouterLink,
    IonContent,
    AsyncPipe,
    LocalizedTimeDistancePipePipe,
    ViewTransitionDirective,
    ViewTransitionChildDirective,
  ],
})
export class CondensedHeaderLayoutComponent implements OnInit {
  @Input({ required: true }) pageTitle!: string;
  @Input() showBackButton = true;
  @Input() settingsPageRoute = '';
  @Input() showSettingsButton = false;
  @Input() useContentFont = false;
  @Input() removeEdgeSpacing = false;
  @Input() titleLang = '';
  @Input() scrollableY = true;
  @Input() lastUpdated: Date | null = null;
  @Output() backButtonClick = new EventEmitter<void>();
  @Output() settingsMenu: EventEmitter<void> = new EventEmitter<void>();
  @ViewChild('content') content?: HTMLIonContentElement;
  isScrolled = false;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;
  protected readonly iconColor = IconColor;
  private readonly translateService = inject(TranslocoService);
  private readonly location = inject(Location);
  private readonly headerLogoSrc = inject(HEADER_LOGO_SRC);
  private readonly themeService = inject(DesignConfigService);
  public readonly activatedRoute = inject(ActivatedRoute);

  get hasLogo(): boolean {
    return !!this.logoSrc;
  }

  get logoSrc(): string | null {
    return this.themeService.select(this.headerLogoSrc);
  }

  get defaultHref(): string {
    const path = this.location.path();
    if (!path) {
      return '/';
    }

    const segments = path.split('/');
    if (segments.length > 1) {
      segments.pop();
      return segments.join('/') || '/';
    }

    return '/';
  }

  ngOnInit(): void {
    this.titleLang = this.translateService.getActiveLang();
  }

  async scrollToTop(duration = 0) {
    await this.content?.scrollToTop(duration);
  }

  emitButtonClick() {
    this.backButtonClick.emit();
  }

  onContentScroll(event: ScrollCustomEvent) {
    const pixelThreshold = 1;
    this.isScrolled = event.detail.scrollTop > pixelThreshold;
  }
}

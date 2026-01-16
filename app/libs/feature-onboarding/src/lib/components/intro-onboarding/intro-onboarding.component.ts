import { Component, inject, OnInit } from '@angular/core';
import { OnboardingButton, OnboardingComponent, UIModule } from '@sw-code/urbo-ui';
import { CORE_MODULE_CONFIG, OnboardingService } from '@sw-code/urbo-core';
import { FeatureOnboardingModule } from '../../feature-onboarding.module';

@Component({
  selector: 'lib-intro-onboarding',
  template: `
    <lib-onboarding
      *transloco="let t"
      [imageUrl]="imageUrl"
      [title]="t('feature_onboarding.intro.header', { app_name: appName })"
      [content]="t('feature_onboarding.intro.content')"
      [buttons]="buttons"></lib-onboarding>
  `,
  imports: [UIModule, OnboardingComponent, FeatureOnboardingModule],
  standalone: true,
})
export class IntroOnboardingComponent implements OnInit {
  imageUrl = 'assets/illustrations/hi.svg';
  buttons: OnboardingButton[] = [];

  protected readonly appName = inject(CORE_MODULE_CONFIG)?.appName;

  private readonly onboardingService = inject(OnboardingService);

  ngOnInit() {
    this.buttons = [
      {
        icon: 'close',
        text: 'feature_onboarding.intro.skip',
        action: () => this.onboardingService.finishOnboarding(),
        selected: false,
        id: 'skip-button',
      },
      {
        icon: 'arrow_forward',
        text: 'feature_onboarding.intro.next',
        action: () => this.onboardingService.navigateToNextSlide(),
        selected: false,
        id: 'next-button',
      },
    ];
  }
}

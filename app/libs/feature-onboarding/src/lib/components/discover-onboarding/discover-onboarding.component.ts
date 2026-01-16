import { Component, inject, OnInit } from '@angular/core';
import { OnboardingButton, OnboardingComponent, UIModule } from '@sw-code/urbo-ui';
import { OnboardingService } from '@sw-code/urbo-core';
import { FeatureOnboardingModule } from '../../feature-onboarding.module';

@Component({
  selector: 'lib-discover-onboarding',
  template: `
    <lib-onboarding
      *transloco="let t"
      [imageUrl]="imageUrl"
      [title]="t('feature_onboarding.header')"
      [content]="t('feature_onboarding.content')"
      [buttons]="buttons"></lib-onboarding>
  `,
  imports: [UIModule, OnboardingComponent, FeatureOnboardingModule],
  standalone: true,
})
export class DiscoverOnboardingComponent implements OnInit {
  imageUrl = 'assets/illustrations/discover.svg';
  buttons: OnboardingButton[] = [];
  private readonly onboardingService = inject(OnboardingService);

  ngOnInit() {
    this.buttons = [
      {
        icon: 'arrow_forward',
        text: 'feature_onboarding.start',
        action: () => this.onboardingService.finishOnboarding(),
        selected: false,
        id: 'finish-button',
      },
    ];
  }
}

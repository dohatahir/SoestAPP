import { Animation, iosTransitionAnimation, createAnimation } from '@ionic/angular/standalone';
import { DeviceService } from '@sw-code/urbo-core';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function viewTransitionAnimationStrategy(baseEl: HTMLElement, opts: any): Animation {
  if (opts.direction === 'back' && DeviceService.isIOS() && !DeviceService.isNativePlatform()) {
    const navigationEnteringElementClass = 'navigation-entering-element';
    const navigationLeavingElementClass = 'navigation-leaving-element';

    opts.enteringEl.classList.add(navigationEnteringElementClass);
    opts.leavingEl?.classList.add(navigationLeavingElementClass);

    return createAnimation().onFinish(() => {
      opts.enteringEl.classList.remove(navigationEnteringElementClass);
      opts.leavingEl?.classList.remove(navigationLeavingElementClass);
    });
  }

  return iosTransitionAnimation(baseEl, opts);
}

import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { OnboardingService, ROUTES } from '@sw-code/urbo-core';

export const hasNotFinishedOnboardingGuard: CanActivateFn = async (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
): Promise<boolean | UrlTree> => {
  const router: Router = inject(Router);
  const onboardingService: OnboardingService = inject(OnboardingService);
  const finishedOnboarding = await onboardingService.hasFinishedOnboarding();

  const UUID_REGEX = /[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i;

  const isDetailPage = UUID_REGEX.test(state.url);

  if (state.url.includes(ROUTES.onboarding) || finishedOnboarding || isDetailPage) {
    return true;
  }

  return router.parseUrl(ROUTES.onboarding);
};

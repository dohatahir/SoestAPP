import { Type } from '@angular/core';
import { ModuleInfo } from '../models/menu.model';

export interface OnboardingComponentInfo {
  component?: Type<unknown>;
  moduleInfo: ModuleInfo;
  isLaterSelected: boolean;
  isActivateSelected: boolean;
}

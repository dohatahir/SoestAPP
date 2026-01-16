import { InjectionToken } from '@angular/core';
import { FeedbackComponent } from '../interfaces/feedback-component.interface';

export const FEEDBACK_COMPONENTS = new InjectionToken<FeedbackComponent[]>(
  'FeedbackComponentsToken',
  {
    factory: () => [],
  },
);

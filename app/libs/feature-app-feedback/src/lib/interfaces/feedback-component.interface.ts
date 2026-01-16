import { Type } from '@angular/core';

export interface FeedbackComponent {
  component: Type<unknown>;
  order: number;
  id?: string;
}

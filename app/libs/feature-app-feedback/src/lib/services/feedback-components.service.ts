import { inject, Injectable } from '@angular/core';
import { FeedbackComponent } from '../interfaces/feedback-component.interface';
import { FEEDBACK_COMPONENTS } from '../tokens/feedback-components.token';

@Injectable({
  providedIn: 'root',
})
export class FeedbackComponentsService {
  private readonly components: FeedbackComponent[] = [];
  private readonly injectedComponents: FeedbackComponent[] =
    inject(FEEDBACK_COMPONENTS, {
      optional: true,
    }) ?? [];

  constructor() {
    if (this.injectedComponents && this.injectedComponents.length > 0) {
      this.injectedComponents.forEach((componentArray) => {
        if (Array.isArray(componentArray)) {
          componentArray.forEach((component) => this.registerComponent(component));
        }
      });
    }
  }

  registerComponent(component: FeedbackComponent): void {
    this.components.push(component);
    this.components.sort((a, b) => a.order - b.order);
  }

  getComponents(): FeedbackComponent[] {
    return [...this.components];
  }

  hasComponents(): boolean {
    return this.components.length > 0;
  }
}

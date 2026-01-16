import { Component, Input } from '@angular/core';

@Component({
  template: '',
})
export abstract class AbstractErrorCardComponent {
  @Input() show = false;

  async onRefreshClick() {
    window.location.reload();
  }
}

import { Component, EventEmitter, Input, Output } from '@angular/core';

import { IonInfiniteScroll, IonInfiniteScrollContent } from '@ionic/angular/standalone';
import { InfiniteScrollCustomEvent } from '@ionic/angular';

@Component({
  selector: 'lib-infinite-scroll',
  template: `
    @if (visible) {
      <ion-infinite-scroll
        [attr.data-cy]="'feed-infinite-scroll'"
        (ionInfinite)="onLoadMore($event)">
        <ion-infinite-scroll-content></ion-infinite-scroll-content>
      </ion-infinite-scroll>
    }
  `,
  imports: [IonInfiniteScroll, IonInfiniteScrollContent],
})
export class InfiniteScrollComponent {
  @Input() visible = false;
  @Output() loadMore = new EventEmitter<InfiniteScrollCustomEvent>();

  onLoadMore(event: InfiniteScrollCustomEvent) {
    this.loadMore.emit(event);
  }
}

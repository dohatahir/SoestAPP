import { Component } from '@angular/core';
import { FeedItem, IFeedCardComponent } from '@sw-code/urbo-core';

@Component({
  template: '',
})
export class EmptyFeedCardComponent implements IFeedCardComponent<FeedItem> {
  feedItem!: FeedItem;
}

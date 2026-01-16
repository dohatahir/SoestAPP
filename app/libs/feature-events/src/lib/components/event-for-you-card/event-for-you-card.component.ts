import { Component } from '@angular/core';
import { ContentCardComponent, LocalizedRelativeTimePipePipe } from '@sw-code/urbo-ui';
import { EventFeedItem } from '../../models/event-feed-item.model';
import { AbstractFeedCardComponent } from '@sw-code/urbo-core';

@Component({
  selector: 'lib-event-for-you-card',
  templateUrl: './event-for-you-card.component.html',
  imports: [LocalizedRelativeTimePipePipe, ContentCardComponent],
})
export class EventForYouCardComponent extends AbstractFeedCardComponent<EventFeedItem> {}

import { InjectionToken, Type } from '@angular/core';
import { EventForYouCardComponent } from '../components/event-for-you-card/event-for-you-card.component';
import { IFeedCardComponent } from '@sw-code/urbo-core';
import { EventFeedItem } from '../models/event-feed-item.model';

export const EVENT_FOR_YOU_CARD_COMPONENT = new InjectionToken<
  Type<IFeedCardComponent<EventFeedItem>>
>('EVENT_FOR_YOU_CARD_COMPONENT', {
  factory: () => EventForYouCardComponent,
});

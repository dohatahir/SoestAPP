import { FeedItem } from '@sw-code/urbo-core';
import { LocalEventStatus } from './local-event-status';

export class EventFeedItem extends FeedItem {
  startDate: Date;
  status: LocalEventStatus = LocalEventStatus.scheduled;
  description: string = '';
  offer?: EventOffer;
  source?: string;

  constructor(data: Partial<EventFeedItem>) {
    super(data);

    Object.assign(this, data);

    this.startDate = data.startDate ? new Date(data.startDate) : new Date();
  }
}

export interface EventOffer {
  url?: string;
  price?: string;
  availability?: string;
  description?: string;
}

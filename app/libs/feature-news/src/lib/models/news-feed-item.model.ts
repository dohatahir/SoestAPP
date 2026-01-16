import { FeedItem } from '@sw-code/urbo-core';

export class NewsFeedItem extends FeedItem {
  description: string = '';
  subtitle?: string;
  source?: string;
  sourceUrl?: string;
}

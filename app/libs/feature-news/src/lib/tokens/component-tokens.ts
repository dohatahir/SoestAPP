import { InjectionToken, Type } from '@angular/core';
import { NewsForYouCardComponent } from '../components/news-for-you-card/news-for-you-card.component';
import { IFeedCardComponent } from '@sw-code/urbo-core';
import { NewsFeedItem } from '../models/news-feed-item.model';

export const NEWS_FOR_YOU_CARD_COMPONENT = new InjectionToken<
  Type<IFeedCardComponent<NewsFeedItem>>
>('NEWS_FOR_YOU_CARD_COMPONENT', {
  factory: () => NewsForYouCardComponent,
});

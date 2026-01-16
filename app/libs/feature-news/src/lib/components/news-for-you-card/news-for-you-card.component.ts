import { Component } from '@angular/core';
import { ContentCardComponent, LocalizedRelativeTimePipePipe } from '@sw-code/urbo-ui';
import { NewsFeedItem } from '../../models/news-feed-item.model';
import { AbstractFeedCardComponent } from '@sw-code/urbo-core';

@Component({
  selector: 'lib-news-for-you-card',
  templateUrl: './news-for-you-card.component.html',
  imports: [LocalizedRelativeTimePipePipe, ContentCardComponent],
})
export class NewsForYouCardComponent extends AbstractFeedCardComponent<NewsFeedItem> {}

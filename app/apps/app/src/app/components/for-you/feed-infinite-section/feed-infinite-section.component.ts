import { Component, Input } from '@angular/core';
import { IonCol, IonRow } from '@ionic/angular/standalone';
import { NgComponentOutlet } from '@angular/common';
import { FeedItem } from '@sw-code/urbo-core';
import { CustomButtonColorScheme, FeedSectionHeaderComponent } from '@sw-code/urbo-ui';

@Component({
  selector: 'app-feed-infinite-section',
  templateUrl: './feed-infinite-section.component.html',
  styleUrls: ['./feed-infinite-section.component.scss'],
  imports: [IonCol, IonRow, NgComponentOutlet, FeedSectionHeaderComponent],
})
export class FeedInfiniteSectionComponent {
  @Input() feedItemsInitialData = true;
  @Input() titleKey = '';
  @Input() subtitleKey?: string;
  @Input() feedItems: FeedItem[] = [];
  @Input() moreFeedItemsAvailable = true;
  @Input() loadingFeedItems = false;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
}

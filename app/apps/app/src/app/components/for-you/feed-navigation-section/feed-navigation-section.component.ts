import { Component, Input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { IonCol, IonRow } from '@ionic/angular/standalone';
import { NgComponentOutlet } from '@angular/common';
import {
  CustomButtonColorScheme,
  CustomButtonType,
  FeedLoadingForYouSkeletonComponent,
  FeedSectionHeaderComponent,
} from '@sw-code/urbo-ui';
import { FeedCategory } from '../../../enums/feed-category';
import { FeedItem, ROUTES } from '@sw-code/urbo-core';

@Component({
  selector: 'app-feed-navigation-section',
  templateUrl: './feed-navigation-section.component.html',
  styleUrls: ['./feed-navigation-section.component.scss'],
  imports: [
    TranslocoDirective,
    IonRow,
    IonCol,
    NgComponentOutlet,
    FeedLoadingForYouSkeletonComponent,
    FeedSectionHeaderComponent,
  ],
})
export class FeedNavigationSectionComponent {
  @Input() feedCategory!: FeedCategory;
  @Input({ required: true }) iconName: string = '';
  @Input() feedItemsInitialData = true;
  @Input() titleKey = '';
  @Input() feedItems: FeedItem[] = [];
  @Input() moreFeedItemsAvailable = true;
  @Input() loadingFeedItems = false;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
  protected readonly routes = ROUTES;

  getFeedUrl(category: FeedCategory): string {
    return `${ROUTES.forYou}/feed/${category}`;
  }
}

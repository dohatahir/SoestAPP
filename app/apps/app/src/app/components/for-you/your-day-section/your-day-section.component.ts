import { Component, Input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { IonCol, IonRow } from '@ionic/angular/standalone';
import { FeedLoadingForYouSkeletonComponent, FeedSectionHeaderComponent } from '@sw-code/urbo-ui';
import { FeedItem } from '@sw-code/urbo-core';

@Component({
  selector: 'app-your-day-section',
  templateUrl: './your-day-section.component.html',
  styleUrls: ['./your-day-section.component.scss'],
  imports: [
    IonRow,
    IonCol,
    NgComponentOutlet,
    FeedLoadingForYouSkeletonComponent,
    FeedSectionHeaderComponent,
  ],
})
export class YourDaySectionComponent {
  @Input() activityFeedItems: FeedItem[] = [];
  @Input() loadingFeedItems = false;
}

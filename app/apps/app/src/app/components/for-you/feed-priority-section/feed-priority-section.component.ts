import { Component, Input } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { NgComponentOutlet } from '@angular/common';
import { IonCol } from '@ionic/angular/standalone';
import {
  ConnectivityErrorCardComponent,
  InstallAsAppCardComponent,
  UpdateNotifierComponent,
  WentWrongErrorCardComponent,
} from '@sw-code/urbo-ui';
import { FeedItem } from '@sw-code/urbo-core';

@Component({
  selector: 'app-priority-section',
  templateUrl: './feed-priority-section.component.html',
  imports: [
    ConnectivityErrorCardComponent,
    WentWrongErrorCardComponent,
    IonCol,
    NgComponentOutlet,
    UpdateNotifierComponent,
    InstallAsAppCardComponent,
  ],
})
export class FeedPrioritySectionComponent {
  @Input() priorityFeedItems: FeedItem[] = [];
  @Input() displayConnectivityError = false;
  @Input() hasFeedItems$!: BehaviorSubject<boolean>;
}

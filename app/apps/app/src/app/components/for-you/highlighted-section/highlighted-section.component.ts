import { Component, Input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { IonCol, IonRow } from '@ionic/angular/standalone';
import { TranslocoDirective } from '@jsverse/transloco';
import { FeedItem } from '@sw-code/urbo-core';
import { CustomButtonColorScheme, FeedSectionHeaderComponent } from '@sw-code/urbo-ui';

@Component({
  selector: 'app-highlighted-section',
  templateUrl: './highlighted-section.component.html',
  styleUrls: ['./highlighted-section.component.scss'],
  imports: [IonRow, TranslocoDirective, IonCol, NgComponentOutlet, FeedSectionHeaderComponent],
})
export class HighlightedSectionComponent {
  @Input() highlightedFeedItems: FeedItem[] = [];
  @Input() loadingFeedItems = false;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
}

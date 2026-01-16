import { Component, Input, Type } from '@angular/core';
import { Observable } from 'rxjs';
import { AsyncPipe, NgComponentOutlet } from '@angular/common';
import { IonCol, IonRow } from '@ionic/angular/standalone';
import { FeedLoadingForYouSkeletonComponent } from '../skeletons/skeleton-feed-loading-for-you/feed-loading-for-you-skeleton.component';
import { FeedSectionHeaderComponent } from '../feed-section-header/feed-section-header.component';
import { CustomButtonColorScheme } from '../../enums/custom-button-schemes.types.enum';

@Component({
  selector: 'lib-section',
  templateUrl: './section.component.html',
  styleUrls: ['./section.component.scss'],
  imports: [
    IonRow,
    IonCol,
    NgComponentOutlet,
    FeedLoadingForYouSkeletonComponent,
    AsyncPipe,
    FeedSectionHeaderComponent,
  ],
})
export class SectionComponent {
  @Input() sectionTitle = '';
  @Input() sectionSubtitle?: string;
  @Input() icon?: string;
  @Input() items: SectionItem[] = [];
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
}

interface SectionItem {
  component: Type<unknown>;
  visible$?: Observable<boolean>;
}

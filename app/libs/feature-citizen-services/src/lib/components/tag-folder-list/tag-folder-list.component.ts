import { Component, Input } from '@angular/core';

import { CitizenServiceMenuSkeletonComponent } from '../citizen-service-menu-skeleton/citizen-service-menu-skeleton.component';
import { CustomHorizontalButtonComponent, TranslateLocalizationPipe } from '@sw-code/urbo-ui';
import { Tag } from '../../models/citizen-service.model';

@Component({
  selector: 'lib-category-folder-list',
  templateUrl: './tag-folder-list.component.html',
  styleUrls: ['./tag-folder-list.component.scss'],
  imports: [
    CitizenServiceMenuSkeletonComponent,
    TranslateLocalizationPipe,
    CustomHorizontalButtonComponent,
  ],
})
export class TagFolderListComponent {
  @Input({ required: true }) tags: Tag[] = [];
  @Input({ required: true }) loading = false;
}

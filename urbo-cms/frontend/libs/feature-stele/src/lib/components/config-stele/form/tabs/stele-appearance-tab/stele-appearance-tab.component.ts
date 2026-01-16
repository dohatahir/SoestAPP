import { Component, EventEmitter, Input, Output } from '@angular/core';

import { MediaPickerComponent } from '../../../../media-picker/media-picker.component';
import { MediaListPickerComponent } from '../../../../media-list-picker/media-list-picker.component';
import { SteleConfiguration } from '../../../../../models/stele.model';

@Component({
  selector: 'lib-stele-appearance-tab',
  standalone: true,
  imports: [MediaPickerComponent, MediaListPickerComponent],
  templateUrl: './stele-appearance-tab.component.html',
})
export class SteleAppearanceTabComponent {
  @Input() config!: SteleConfiguration;

  @Output() logoTopRightSelected = new EventEmitter<File>();
  @Output() logoTopRightCleared = new EventEmitter<void>();
  @Output() backgroundImageSelected = new EventEmitter<File>();
  @Output() backgroundImageCleared = new EventEmitter<void>();
  @Output() sponsorLogoSelected = new EventEmitter<File>();
  @Output() sponsorLogoRemoved = new EventEmitter<number>();
}

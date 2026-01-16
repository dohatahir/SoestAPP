import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MediaResponse } from '@sw-code/urbo-cms-stele-api';
import { FileUploadModule } from 'primeng/fileupload';

import { Button } from 'primeng/button';

@Component({
  selector: 'lib-media-picker',
  standalone: true,
  imports: [FileUploadModule, Button],
  templateUrl: './media-picker.component.html',
})
export class MediaPickerComponent {
  @Input() label = '';
  @Input() media?: MediaResponse | null;
  @Input() maxFileSize = 1_000_000;
  @Input() chooseLabel = 'Datei wählen';
  @Input() helperText = 'Max. 1MB, Bildformate';
  @Output() upload = new EventEmitter<File>();
  @Output() remove = new EventEmitter<void>();
}

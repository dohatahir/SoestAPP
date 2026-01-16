import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FileUploadModule } from 'primeng/fileupload';
import { Button } from 'primeng/button';

@Component({
  selector: 'lib-media-list-picker',
  standalone: true,
  imports: [FileUploadModule, Button],
  templateUrl: './media-list-picker.component.html',
})
export class MediaListPickerComponent {
  @Input() label = '';
  @Input() items: Media[] | null | undefined = [];
  @Input() accept = 'image/*,application/pdf,video/mp4';
  @Input() maxFileSize = 1_000_000;
  @Input() chooseLabel = 'Logo hinzufügen';
  @Input() helperText = 'Max. 1MB, Bildformate';
  @Output() add = new EventEmitter<File>();
  @Output() remove = new EventEmitter<number>();

  displayName(item: Media): string {
    return (
      item.name?.trim() ||
      item.originalFilename?.trim() ||
      item.filename?.trim() ||
      'Unbekannte Datei'
    );
  }

  isImage(item: Media): boolean {
    return !!item.type && item.type.startsWith('image/');
  }

  isVideo(item: Media): boolean {
    return item.type === 'video/mp4';
  }

  isPdf(item: Media): boolean {
    return item.type === 'application/pdf';
  }
}

export interface Media {
  url: string;
  type: string;
  filename: string;
  originalFilename?: string;
  name?: string;
}

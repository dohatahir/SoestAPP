import { Component, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { FileUpload, FileSelectEvent } from 'primeng/fileupload';
import { POI_MODULE_CONFIG } from '../../poi-module.config';

@Component({
  selector: 'urbo-cms-pois-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss'],
  standalone: false,
})
export class FileUploadComponent {
  @Input() currentFilename?: string | null = null;
  @Output() fileSelected = new EventEmitter<File>();
  @ViewChild('fileUpload') fileUpload?: FileUpload;

  previewUrl: string | null = null;
  protected readonly config = inject(POI_MODULE_CONFIG);

  onFileSelect(event: FileSelectEvent) {
    const file: File = event.files[0];
    if (file.type === 'image/svg+xml') {
      const textReader = new FileReader();
      textReader.onload = async (e: ProgressEvent<FileReader>) => {
        const originalSvg = e.target?.result as string;
        const cleanedSvg = await this.removeWhitespaceAndResizeSvg(originalSvg, 25);
        const blob = new Blob([cleanedSvg], { type: 'image/svg+xml' });
        const newFile = new File([blob], file.name, { type: 'image/svg+xml' });

        const dataUrlReader = new FileReader();
        dataUrlReader.onload = (ev: ProgressEvent<FileReader>) => {
          this.previewUrl = ev.target?.result as string;
          this.fileSelected.emit(newFile);
        };
        dataUrlReader.readAsDataURL(newFile);
      };
      textReader.readAsText(file);
      this.fileUpload?.clear();
    }
  }

  onReplace() {
    const nativeInput = this.fileUpload?.basicFileInput?.nativeElement;
    if (nativeInput) {
      nativeInput.click();
    }
  }

  private async removeWhitespaceAndResizeSvg(svgText: string, desiredSize = 245): Promise<string> {
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(svgText, 'image/svg+xml');
    const originalSvg = svgDoc.documentElement;

    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    while (originalSvg.firstChild) {
      group.appendChild(originalSvg.firstChild);
    }
    originalSvg.appendChild(group);

    const hiddenSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    hiddenSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    hiddenSvg.style.position = 'absolute';
    hiddenSvg.style.opacity = '0';
    hiddenSvg.style.pointerEvents = 'none';

    hiddenSvg.appendChild(originalSvg);
    document.body.appendChild(hiddenSvg);

    const bbox = group.getBBox();

    document.body.removeChild(hiddenSvg);

    if (bbox.width > 0 && bbox.height > 0) {
      originalSvg.setAttribute('viewBox', `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`);

      const finalSize = Math.round(desiredSize);
      originalSvg.setAttribute('width', String(finalSize));
      originalSvg.setAttribute('height', String(finalSize));
    }

    const serializer = new XMLSerializer();
    return serializer.serializeToString(originalSvg);
  }
}

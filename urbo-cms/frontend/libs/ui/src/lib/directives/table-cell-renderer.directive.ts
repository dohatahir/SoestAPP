import { Directive, ElementRef, Input, OnInit, Renderer2, inject } from '@angular/core';
import { ImagePathPipe, ImagePipe } from '@sw-code/urbo-cms-core';

@Directive({
  selector: '[urboCmsUiTableCellRenderer]',
  providers: [ImagePipe, ImagePathPipe],
  standalone: false,
})
export class TableCellRendererDirective implements OnInit {
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly imagePipe = inject(ImagePipe);

  @Input() urboCmsUiTableCellRenderer?: string;
  // eslint-disable-next-line
  @Input() rowData: any;
  @Input({ required: true }) field = '';
  @Input() truncateLength = 50;

  ngOnInit() {
    this.renderCell();
  }

  private renderCell() {
    const value = this.getNestedValue(this.rowData, this.field);

    switch (this.urboCmsUiTableCellRenderer) {
      case 'datetime':
        this.renderer.setProperty(
          this.el.nativeElement,
          'innerHTML',
          value ? new Date(value).toLocaleString('de-DE') : '',
        );
        break;
      case 'date':
        this.renderer.setProperty(
          this.el.nativeElement,
          'innerHTML',
          value ? new Date(value).toLocaleDateString('de-DE') : '',
        );
        break;
      case 'time':
        this.renderer.setProperty(
          this.el.nativeElement,
          'innerHTML',
          value ? new Date(value).toLocaleTimeString('de-DE') : '',
        );
        break;
      case 'image':
        if (value) {
          const transformedUrl = this.imagePipe.transform(value);
          if (transformedUrl && transformedUrl !== 'null') {
            const img = this.renderer.createElement('img');
            this.renderer.setAttribute(img, 'src', transformedUrl);
            this.renderer.setAttribute(img, 'alt', 'Image');
            this.renderer.setAttribute(img, 'width', '100');
            this.renderer.appendChild(this.el.nativeElement, img);
          } else {
            this.renderer.setProperty(this.el.nativeElement, 'innerHTML', 'Kein Bild');
          }
        } else {
          this.renderer.setProperty(this.el.nativeElement, 'innerHTML', 'Kein Bild');
        }
        break;

      default: {
        const decoded = this.decodeHtml(this.toDisplayString(value));
        const truncated = this.truncateText(decoded);
        this.renderer.setProperty(this.el.nativeElement, 'textContent', truncated);
      }
    }
  }

  // eslint-disable-next-line
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc?.[part], obj);
  }

  private toDisplayString(value: unknown): string {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    return '';
  }

  private decodeHtml(value: string): string {
    const div = document.createElement('div');
    div.innerHTML = value;
    return div.textContent;
  }

  private truncateText(text: string): string {
    if (text.length > this.truncateLength) {
      return text.substring(0, this.truncateLength) + '...';
    }
    return text;
  }
}

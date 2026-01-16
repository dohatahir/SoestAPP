import { Component, inject, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { IconService } from '../../services/icon.service';
import { WasteType } from '../../models/waste-type.values';

@Component({
  selector: 'lib-waste-icon',
  standalone: true,
  imports: [],
  template: `<span class="waste-icon" [innerHTML]="svgIcon"></span>`,
  styles: [
    `
      .waste-icon {
        display: inline-block;
        width: 100%;
        height: 100%;
      }
    `,
  ],
})
export class WasteIconComponent implements OnChanges {
  private readonly iconService: IconService = inject(IconService);
  private readonly sanitizer: DomSanitizer = inject(DomSanitizer);

  @Input({ required: true }) wasteType!: WasteType;

  svgIcon: SafeHtml = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['wasteType']) {
      this.loadIcon();
    }
  }

  private loadIcon(): void {
    const svgSrc = this.iconService.getIcon(this.wasteType);
    this.svgIcon = this.sanitizer.bypassSecurityTrustHtml(svgSrc);
  }
}

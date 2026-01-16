import { Component, HostBinding, Input } from '@angular/core';

export type SeparationLineMode = 'general' | 'detailsHeader' | 'detailsContent';

@Component({
  selector: 'lib-separation-line',
  templateUrl: './separation-line.component.html',
  styleUrls: ['./separation-line.component.scss'],
})
export class SeparationLineComponent {
  @Input() mode: SeparationLineMode = 'general';

  @HostBinding('class.mode-general') get isGeneral(): boolean {
    return this.mode === 'general';
  }

  @HostBinding('class.mode-detailsHeader') get isDetailsHeader(): boolean {
    return this.mode === 'detailsHeader';
  }

  @HostBinding('class.mode-detailsContent') get isDetailsContent(): boolean {
    return this.mode === 'detailsContent';
  }
}

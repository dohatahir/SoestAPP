import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IonRow } from '@ionic/angular/standalone';
import { GeneralIconComponent, IconFontSize, IconType } from '@sw-code/urbo-ui';

@Component({
  selector: 'lib-help-listing-item',
  templateUrl: './listing-item.component.html',
  styleUrls: ['./listing-item.component.scss'],
  imports: [IonRow, GeneralIconComponent],
})
export class ListingItemComponent {
  @Input() title = '';
  @Input() description = '';
  @Input() linkUrl = '';
  @Input() linkText = '';
  @Input() icon = '';
  @Output() linkClick = new EventEmitter<void>();
  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;

  constructor() {
    // #region agent log
    const activeComponentRequests = performance.getEntriesByType('resource').filter((r:any)=>r.name.includes('@ng/component')).length;
    fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'listing-item.component.ts:12',message:'ListingItemComponent constructor called',data:{activeComponentRequests:activeComponentRequests},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'})}).catch(()=>{});
    // #endregion
  }

  onLinkClick(): void {
    this.linkClick.emit();
  }
}

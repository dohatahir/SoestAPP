import { Component, Input, OnInit } from '@angular/core';
import { IonCol } from '@ionic/angular/standalone';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgComponentOutlet } from '@angular/common';
import { ComponentType } from '@angular/cdk/portal';

@Component({
  selector: 'lib-info-card-section',
  templateUrl: './info-card-section.component.html',
  standalone: true,
  imports: [IonCol, TranslocoDirective, NgComponentOutlet],
})
export class InfoCardSectionComponent implements OnInit {
  @Input() component!: ComponentType<unknown>;
  componentToRender?: ComponentType<unknown>;

  constructor() {
    // #region agent log
    const activeComponentRequests = performance.getEntriesByType('resource').filter((r:any)=>r.name.includes('@ng/component')).length;
    const allRequests = performance.getEntriesByType('resource').length;
    fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'info-card-section.component.ts:20',message:'InfoCardSectionComponent constructor called',data:{activeComponentRequests:activeComponentRequests,totalRequests:allRequests,memoryInfo:(performance as any).memory?{usedJSHeapSize:(performance as any).memory.usedJSHeapSize,totalJSHeapSize:(performance as any).memory.totalJSHeapSize}:null,hasComponent:!!this.component},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'})}).catch(()=>{});
    // #endregion
  }

  ngOnInit(): void {
    // #region agent log
    const activeComponentRequests = performance.getEntriesByType('resource').filter((r:any)=>r.name.includes('@ng/component')).length;
    fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'info-card-section.component.ts:28',message:'InfoCardSectionComponent ngOnInit called',data:{activeComponentRequests:activeComponentRequests,hasComponent:!!this.component},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'})}).catch(()=>{});
    // #endregion
    // Delay component rendering if too many concurrent requests to avoid ERR_INSUFFICIENT_RESOURCES
    const activeRequests = performance.getEntriesByType('resource').filter((r:any)=>r.name.includes('@ng/component')).length;
    if (activeRequests > 100) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'info-card-section.component.ts:33',message:'Delaying component render due to high request count',data:{activeRequests:activeRequests},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      // Wait for requests to settle before rendering
      setTimeout(() => {
        this.componentToRender = this.component;
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'info-card-section.component.ts:38',message:'Component render delayed, now rendering',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
        // #endregion
      }, 100);
    } else {
      this.componentToRender = this.component;
    }
  }
}

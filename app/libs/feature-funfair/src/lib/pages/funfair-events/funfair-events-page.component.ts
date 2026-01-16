import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { CondensedHeaderLayoutComponent, ContentCardComponent } from '@sw-code/urbo-ui';
import { FunfairEvent } from '../../models/funfair-event.model';
import { FUNFAIR_CONFIG, FunfairConfig } from '../../funfair-tokens';
import { ModuleInfo } from '@sw-code/urbo-core';
import { FUNFAIR_MODULE_INFO } from '../../feature-funfair-module';

@Component({
  selector: 'lib-funfair-events',
  templateUrl: './funfair-events-page.component.html',
  imports: [TranslocoDirective, CondensedHeaderLayoutComponent, ContentCardComponent],
})
export class FunfairEventsPageComponent {
  private readonly funfairConfig: FunfairConfig = inject(FUNFAIR_CONFIG);
  private readonly funfairModuleInfo: ModuleInfo = inject(FUNFAIR_MODULE_INFO);

  protected readonly baseRoutingPath: string = this.funfairModuleInfo.baseRoutingPath;
  events: FunfairEvent[] = this.funfairConfig.events;
}

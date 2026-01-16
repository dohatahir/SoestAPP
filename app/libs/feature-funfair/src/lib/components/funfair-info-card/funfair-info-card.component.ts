import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ContentCardComponent, IconColor } from '@sw-code/urbo-ui';
import { DesignConfigService, ModuleInfo } from '@sw-code/urbo-core';
import { FUNFAIR_MODULE_INFO } from '../../feature-funfair-module';

@Component({
  selector: 'lib-funfair-info-card',
  templateUrl: './funfair-info-card.component.html',
  styleUrls: ['./funfair-info-card.component.scss'],
  imports: [TranslocoDirective, ContentCardComponent],
})
export class FunfairInfoCardComponent {
  private readonly themeService = inject(DesignConfigService);
  private readonly moduleInfo: ModuleInfo = inject(FUNFAIR_MODULE_INFO);

  protected readonly baseRoutingPath: string = this.moduleInfo.baseRoutingPath;
  protected readonly iconColor = IconColor;
  protected readonly darkModeActive: boolean = this.themeService.is('dark');
}

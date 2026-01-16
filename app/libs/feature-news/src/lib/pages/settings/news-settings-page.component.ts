import { Component } from '@angular/core';
import { NewsSettingsMenuComponent } from '../../components/news-settings-menu/news-settings-menu.component';
import { TranslocoDirective } from '@jsverse/transloco';
import { CondensedHeaderLayoutComponent } from '@sw-code/urbo-ui';

@Component({
  selector: 'lib-news-settings-page',
  templateUrl: './news-settings-page.component.html',
  imports: [TranslocoDirective, CondensedHeaderLayoutComponent, NewsSettingsMenuComponent],
})
export class NewsSettingsPageComponent {}

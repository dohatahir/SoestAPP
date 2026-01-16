import { Component, inject, OnInit } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import {
  ActionBarItem,
  ActionButtonBarComponent,
  CondensedHeaderLayoutComponent,
} from '@sw-code/urbo-ui';
import { BrowserService } from '@sw-code/urbo-core';
import { ActivatedRoute, Router } from '@angular/router';
import { getCategoryFromSourceCategory } from '../../shared/funfair-group-util';
import {
  FunfairContentPage,
  FunfairContentPageLink,
} from '../../models/funfair-content-page.model';
import { FUNFAIR_CONFIG } from '../../funfair-tokens';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'lib-funfair-content-page',
  templateUrl: './funfair-content-page.component.html',
  imports: [TranslocoDirective, CondensedHeaderLayoutComponent, ActionButtonBarComponent],
})
export class FunfairContentPageComponent implements OnInit {
  private readonly browserService = inject(BrowserService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly funfairConfig = inject(FUNFAIR_CONFIG);
  private readonly translocoService = inject(TranslocoService);

  pageContent?: FunfairContentPage;
  sectionActions: ActionBarItem[][] = [];

  ngOnInit(): void {
    if (this.route.snapshot.params['pageKey']) {
      this.pageContent = this.funfairConfig.contentPages[this.route.snapshot.params['pageKey']];
      void this.prepareSectionActions();
    }
  }

  openUrl(url: string) {
    void this.browserService.openInExternalBrowser(url);
  }

  async navigateToFunfairMap(featureId: number, category: string) {
    await this.router.navigate(['/map'], {
      queryParams: {
        poiId: featureId,
        categoryId: category,
        mode: 'special',
        pageType: 'poiDetails',
        categoryName: getCategoryFromSourceCategory(category),
      },
    });
  }

  private async prepareSectionActions() {
    if (!this.pageContent) return;
    for (const section of this.pageContent.content) {
      this.sectionActions.push(await this.getSectionActions(section));
    }
  }

  protected async getSectionActions(section: FunfairContentPageLink) {
    const actions = [];
    if (section.featureId && section.category) {
      actions.push({
        label: await firstValueFrom(
          this.translocoService.selectTranslate('feature_funfair.buttons.funfair_map'),
        ),
        icon: 'map',
        onClick: this.navigateToFunfairMap.bind(this, section.featureId, section.category),
      });
    }
    if (section.linkUrl) {
      actions.push({
        label: await firstValueFrom(
          this.translocoService.selectTranslate('feature_funfair.buttons.in_browser'),
        ),
        icon: 'open_in_new',
        linkUrl: section.linkUrl,
        onClick: this.openUrl.bind(this, section.linkUrl),
      });
    }
    if (section.downloadUrl) {
      actions.push({
        label: await firstValueFrom(
          this.translocoService.selectTranslate('feature_funfair.buttons.download'),
        ),
        icon: 'download',
        downloadUrl: section.downloadUrl,
        onClick: this.openUrl.bind(this, section.downloadUrl),
      });
    }
    return actions;
  }
}

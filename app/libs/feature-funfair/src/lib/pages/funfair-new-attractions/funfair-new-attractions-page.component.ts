import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ActionButtonBarComponent, CondensedHeaderLayoutComponent } from '@sw-code/urbo-ui';
import { BrowserService } from '@sw-code/urbo-core';
import { Router } from '@angular/router';
import { getCategoryFromSourceCategory } from '../../shared/funfair-group-util';

@Component({
  selector: 'lib-funfair-new-attractions',
  templateUrl: './funfair-new-attractions-page.component.html',
  imports: [TranslocoDirective, CondensedHeaderLayoutComponent, ActionButtonBarComponent],
})
export class FunfairNewAttractionsPageComponent {
  sections = [
    {
      title: 'feature_funfair.new_attractions.air_wolf.title',
      content: 'feature_funfair.new_attractions.air_wolf.content',
      featureId: 325,
      category: 'Fahrgeschäft',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/allgemeine-infos.php#anchor_e2673960_Accordion-NEU--Air-Wolf',
    },
    {
      title: 'feature_funfair.new_attractions.crystals_city.title',
      content: 'feature_funfair.new_attractions.crystals_city.content',
      featureId: 320,
      category: 'Laufgeschäft',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/allgemeine-infos.php#anchor_a9bc0a4d_Accordion-NEU--Crystals-City',
    },
    {
      title: 'feature_funfair.new_attractions.geistertempel.title',
      content: 'feature_funfair.new_attractions.geistertempel.content',
      featureId: 312,
      category: 'Laufgeschäft',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/allgemeine-infos.php#anchor_b33fd283_Accordion-NEU--Geistertempel',
    },
    {
      title: 'feature_funfair.new_attractions.havana.title',
      content: 'feature_funfair.new_attractions.havana.content',
      featureId: 257,
      category: 'Laufgeschäft',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/allgemeine-infos.php#anchor_e2b5ed3c_Accordion-NEU--Havanna',
    },
    {
      title: 'feature_funfair.new_attractions.phaenomenon.title',
      content: 'feature_funfair.new_attractions.phaenomenon.content',
      featureId: 318,
      category: 'Laufgeschäft',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/allgemeine-infos.php#anchor_572e9ac8_Accordion-NEU--Phaenomenon',
    },
    {
      title: 'feature_funfair.new_attractions.swing_up.title',
      content: 'feature_funfair.new_attractions.swing_up.content',
      featureId: 305,
      category: 'Fahrgeschäft',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/allgemeine-infos.php#anchor_51a81ab3_Accordion-NEU--Swing-Up',
    },
    {
      title: 'feature_funfair.new_attractions.the_beast.title',
      content: 'feature_funfair.new_attractions.the_beast.content',
      featureId: 316,
      category: 'Fahrgeschäft',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/allgemeine-infos.php#anchor_bd46b5b9_Accordion-NEU--The-Beast-Hulk-vs--Thanos',
    },
  ];
  private readonly browserService = inject(BrowserService);
  private readonly router = inject(Router);

  openUrl(url: string) {
    void this.browserService.openInExternalBrowser(url);
  }

  async navigateToFunfairMap(featureId: number, category: string) {
    await this.router.navigate(['/map'], {
      queryParams: {
        poiId: featureId,
        mode: 'special',
        categoryId: category,
        pageType: 'poiDetails',
        categoryName: getCategoryFromSourceCategory(category),
      },
    });
  }
}

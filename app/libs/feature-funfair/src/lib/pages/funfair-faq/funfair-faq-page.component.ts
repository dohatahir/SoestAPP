import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ActionButtonBarComponent, CondensedHeaderLayoutComponent } from '@sw-code/urbo-ui';

import { BaseShareService, BrowserService, PdfService } from '@sw-code/urbo-core';
import { Router } from '@angular/router';
import { getCategoryFromSourceCategory } from '../../shared/funfair-group-util';

@Component({
  selector: 'lib-funfair-faq',
  templateUrl: './funfair-faq-page.component.html',
  imports: [TranslocoDirective, CondensedHeaderLayoutComponent, ActionButtonBarComponent],
})
export class FunfairFaqPageComponent {
  sections = [
    {
      title: 'feature_funfair.faq.citizen_info.title',
      content: 'feature_funfair.faq.citizen_info.content',
      linkUrl:
        'https://www.soest.de/politik-verwaltung/dienstleistungen-a-z/allerheiligenkirmes-anwohnerinformationen',
      category: '',
      boothNumber: -1,
      pdfUrl: '',
    },
    {
      title: 'feature_funfair.faq.roadblocks.title',
      content: 'feature_funfair.faq.roadblocks.content',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/sonderinfos.php#anchor_7844a400_Strassen--und-Parkplatzsperrungen',
      category: '',
      boothNumber: -1,
      pdfUrl: '',
    },
    {
      title: 'feature_funfair.faq.arrival.title',
      content: 'feature_funfair.faq.arrival.content',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/anreise-und-aufenthalt_ahk.php#anchor_b0f7861a_Ihr-Weg-zur-Allerheiligenkirmes',
      category: '',
      boothNumber: -1,
      pdfUrl: '',
    },
    {
      title: 'feature_funfair.faq.parking.title',
      content: 'feature_funfair.faq.parking.content',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/anreise-und-aufenthalt_ahk.php#anchor_0dec8249_Parkmoeglichkeiten',
      category: '',
      boothNumber: -1,
      pdfUrl: '',
    },
    {
      title: 'feature_funfair.faq.park_ride.title',
      content: 'feature_funfair.faq.park_ride.content',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/anreise-und-aufenthalt_ahk.php#anchor_27835da3_Park--amp--Ride',
      category: '',
      boothNumber: -1,
      pdfUrl: '',
    },
    {
      title: 'feature_funfair.faq.safety_office.title',
      content: 'feature_funfair.faq.safety_office.content',
      linkUrl:
        'https://www.so-ist-soest.de/de/veranstaltungen/herbst/allerheiligenkirmes/sonderinfos.php#anchor_64d72c49_Allerheiligenkirmes---Erreichbarkeit-Ordnungsamt--Sicherheitsbuero',
      category: '',
      boothNumber: -1,
      pdfUrl: '',
    },
  ];
  private readonly shareService = inject(BaseShareService);
  private readonly router = inject(Router);
  private readonly pdfService = inject(PdfService);
  private readonly browserService = inject(BrowserService);

  openUrl(url: string) {
    void this.browserService.openInExternalBrowser(url);
  }

  async openPDF(filePath: string) {
    await this.pdfService.openPDF(filePath);
  }

  navigateToFunfairMap(featureId: number, category: string) {
    void this.router.navigate(['map/feature/funfair'], {
      queryParams: {
        id: featureId,
        category: getCategoryFromSourceCategory(category),
      },
    });
  }
}

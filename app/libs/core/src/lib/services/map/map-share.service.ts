import { inject, Injectable } from '@angular/core';
import { BaseShareService } from '../share/base-share.service';
import { MapMode } from '../../models/map-mode.type';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class MapShareService {
  private readonly router = inject(Router);
  private readonly baseShareService = inject(BaseShareService);

  buildPoiShareUrl(
    categoryId: string,
    poiId: string,
    mode: MapMode,
    categoryName: string,
    poiName: string,
  ): string {
    const tree = this.router.createUrlTree(['/map'], {
      queryParams: {
        mode: mode,
        poiId: poiId,
        categoryId,
        pageType: 'poiDetails',
        categoryName: categoryName || poiName || '',
      },
    });

    return this.baseShareService.cleanUrlScheme(
      new URL(this.router.serializeUrl(tree), window.location.origin).toString(),
    );
  }

  async sharePoiLink(
    categoryId: string,
    poiId: string,
    mode: MapMode,
    categoryName: string,
    poiName: string,
    text: string,
  ) {
    const url = this.buildPoiShareUrl(categoryId, poiId, mode, categoryName, poiName);

    await this.baseShareService.share(poiName, text, url);
  }
}

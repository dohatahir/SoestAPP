import { Component, inject, Input } from '@angular/core';
import { IonRouterLinkWithHref } from '@ionic/angular/standalone';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AbstractFeedCardComponent,
  Category,
  MapsNavigationService,
  NavService,
  PoiFeedItem,
  PoiWithDistance,
} from '@sw-code/urbo-core';
import { IconColor, IconFontSize, IconType, PoiListContainerComponent } from '@sw-code/urbo-ui';
import { FunfairMapDetailsPageComponent } from '../funfair-map-details/funfair-map-details-page.component';
import { NgTemplateOutlet } from '@angular/common';
import { take } from 'rxjs';
import { FunfairMapService } from '../../services/funfair-map.service';

@Component({
  selector: 'lib-fun-fair-poi-card',
  templateUrl: './funfair-poi-card.component.html',
  standalone: true,
  imports: [IonRouterLinkWithHref, RouterLink, PoiListContainerComponent, NgTemplateOutlet],
})
export class FunfairPoiCardComponent extends AbstractFeedCardComponent<PoiFeedItem> {
  @Input() poiWithDistanceId = '';
  @Input() categoryName = '';
  @Input() categories: Category[] = [];
  @Input() title: string = '';
  @Input() distance: number | null = null;
  @Input() street: string = '';
  @Input() poiWithDistance?: PoiWithDistance;
  @Input() fromBookmarks = false;
  @Input() isFromSearch = false;
  nextPage = FunfairMapDetailsPageComponent;
  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;
  protected readonly iconColor = IconColor;
  private readonly navService = inject(NavService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly mapService = inject(FunfairMapService);
  private readonly mapsNavigationService = inject(MapsNavigationService);

  async navigateAccordingToMode() {
    if (this.poiWithDistanceId) {
      await this.navService.pushPage(
        this.nextPage,
        {
          poiId: this.poiWithDistanceId,
          categoryName: this.categoryName,
          categories: this.categories,
          poiWithDistance: this.poiWithDistance,
          isFromBookmark: this.fromBookmarks,
          isFromSearch: this.isFromSearch,
        },
        { animated: true },
      );
    } else {
      const commands = Array.isArray(this.routerLink)
        ? this.routerLink
        : ['./map', this.feedItem.id];
      await this.router.navigate(commands, { relativeTo: this.activatedRoute });
    }
  }

  async navigateMapClick(): Promise<void> {
    if (this.poiWithDistance?.poi) {
      await this.mapsNavigationService.navigateToLocation(
        this.poiWithDistance.poi.location.coordinates.latitude,
        this.poiWithDistance.poi.location.coordinates.longitude,
      );
    } else {
      this.mapService
        .getPoiWithDistanceById(this.feedItem.id)
        .pipe(take(1))
        .subscribe(async (poiWithDistance) => {
          if (!poiWithDistance) return;
          await this.mapsNavigationService.navigateToLocation(
            poiWithDistance.poi.location.coordinates.latitude,
            poiWithDistance.poi.location.coordinates.longitude,
          );
        });
    }
  }
}

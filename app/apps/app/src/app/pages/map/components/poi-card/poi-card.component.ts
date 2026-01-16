import { Component, inject, Input, OnInit } from '@angular/core';
import { IonRouterLinkWithHref } from '@ionic/angular/standalone';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MapDetailsPageComponent } from '../../map-details/map-details-page.component';
import {
  AbstractFeedCardComponent,
  Category,
  MapIntegration,
  MapsNavigationService,
  NavService,
  PoiFeedItem,
  PoiService,
  PoiWithDistance,
} from '@sw-code/urbo-core';
import {
  IconColor,
  IconFontSize,
  IconType,
  PoiListContainerComponent,
  UIModule,
} from '@sw-code/urbo-ui';
import { catchError, of, take } from 'rxjs';

@Component({
  selector: 'app-poi-card',
  templateUrl: './poi-card.component.html',
  standalone: true,
  imports: [UIModule, IonRouterLinkWithHref, RouterLink, PoiListContainerComponent],
})
export class PoiCardComponent extends AbstractFeedCardComponent<PoiFeedItem> implements OnInit {
  @Input() poiWithDistanceId = '';
  @Input() categoryName = '';
  @Input() categories: Category[] = [];
  @Input() fromSearch = false;

  nextPage = MapDetailsPageComponent;
  moduleMapIntegrations: MapIntegration[] = [];
  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;
  protected readonly iconColor = IconColor;
  private readonly navService = inject(NavService);
  private readonly poiService = inject(PoiService);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly mapsNavigationService = inject(MapsNavigationService);

  ngOnInit(): void {
    this.fetchModuleMapIntegrations();
  }

  async navigateMapClick(): Promise<void> {
    if (this.feedItem.geoCoordinates) {
      await this.mapsNavigationService.navigateToLocation(
        this.feedItem.geoCoordinates.latitude,
        this.feedItem.geoCoordinates.longitude,
      );
    } else {
      this.poiService
        .getPoiById(this.feedItem.id)
        .pipe(take(1))
        .subscribe(async (poiWithDistance: PoiWithDistance) => {
          await this.mapsNavigationService.navigateToLocation(
            poiWithDistance.poi.location.coordinates.latitude,
            poiWithDistance.poi.location.coordinates.longitude,
          );
        });
    }
  }

  async navigateAccordingToMode() {
    const integration = this.moduleMapIntegrations.find(
      (mi) => Array.isArray(mi.poi) && mi.poi.some((p) => p.id === this.feedItem.id),
    );

    if (integration) {
      const targetCategory = integration.category;

      const targetDetailsComponent = targetCategory?.detailsComponent;

      if (targetDetailsComponent) {
        await this.navService.pushPage(
          targetDetailsComponent,
          {
            poiId: this.feedItem.id,
            categoryId: targetCategory.id,
            categoryName: this.categoryName,
            categories: this.categories,
          },
          { animated: true },
        );
        return;
      }
    } else if (this.poiWithDistanceId) {
      await this.navService.pushPage(
        this.nextPage,
        {
          poiId: this.poiWithDistanceId,
          categoryName: this.categoryName,
          categories: this.categories,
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

  fetchModuleMapIntegrations() {
    this.poiService
      .getMapIntegrationsFromModules()
      .pipe(
        take(1),
        catchError(() => of([])),
      )
      .subscribe((mapIntegrations) => {
        this.moduleMapIntegrations = mapIntegrations;
      });
  }
}

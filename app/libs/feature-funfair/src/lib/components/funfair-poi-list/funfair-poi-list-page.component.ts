import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { IonContent, IonHeader, IonSkeletonText } from '@ionic/angular/standalone';
import {
  CondensedHeaderLayoutComponent,
  CustomButtonType,
  CustomModalHeaderComponent,
  CustomSelectableIconTextButton,
  NotificationCardComponent,
  RefresherComponent,
  SeparationLineComponent,
  ShowGeolocationRequestDirective,
} from '@sw-code/urbo-ui';
import { RouterLink } from '@angular/router';
import {
  Category,
  DeviceService,
  GeolocationService,
  MapNavigationService,
  MapService,
  NavService,
  PageType,
  Poi,
  PoiFeedItem,
  PoiWithDistance,
  SimplifiedPermissionState,
  StorageKeyType,
  StorageService,
} from '@sw-code/urbo-core';
import { filter, firstValueFrom, from, map, switchMap, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RefresherCustomEvent } from '@ionic/angular';
import { FunfairPoiCardComponent } from '../fun-fair-poi-card/funfair-poi-card.component';
import { FunfairMapService } from '../../services/funfair-map.service';
import { getDistance } from 'geolib';
import { FUNFAIR_CONFIG } from '../../funfair-tokens';
import { FunfairBookmarkService } from '../../services/funfair-bookmark.service';
import { PredefinedCategory } from '../../models/funfair-category.model';
import { FunfairCategoryService } from '../../services/funfair-category.service';

@Component({
  selector: 'lib-fun-fair-poi-list',
  templateUrl: './funfair-poi-list-page.component.html',
  styleUrls: ['./funfair-poi-list-page.component.scss'],
  imports: [
    TranslocoDirective,
    IonHeader,
    CustomModalHeaderComponent,
    IonContent,
    NotificationCardComponent,
    FunfairPoiCardComponent,
    IonSkeletonText,
    CondensedHeaderLayoutComponent,
    RefresherComponent,
    RouterLink,
    ShowGeolocationRequestDirective,
    SeparationLineComponent,
  ],
})
export class FunfairPoiListPageComponent implements OnInit {
  @Input() categoryId = '';
  @Input() categoryName = '';
  @Input() categories: Category[] = [];
  @Input() selectedCategoryIds: string[] = [];
  @Input() isFromBookmark = false;

  poiFeedItems: PoiFeedItem[] = [];
  funfairItems: PoiWithDistance[] = [];

  selectedCategoryId: string | null = null;
  isLoading = true;
  usingCurrentLocation = false;
  searchActive: boolean = false;
  public translateService = inject(TranslocoService);
  protected readonly customButtonType = CustomButtonType;
  protected geolocationService = inject(GeolocationService);
  private readonly funfairBookmarkService = inject(FunfairBookmarkService);
  private readonly funfairConfig = inject(FUNFAIR_CONFIG);
  permissionButton: CustomSelectableIconTextButton[] = [
    {
      icon: 'open_in_new',
      text: 'map.location_permission_card.open',
      selected: false,
      applySelectionStyle: false,
      onSelect: async () => await this.geolocationService.requestPermissions(),
    },
  ];
  protected deviceService = inject(DeviceService);
  protected isNativePlatform: () => boolean = DeviceService.isNativePlatform;

  private readonly destroyRef = inject(DestroyRef);
  private readonly mapService = inject(MapService);
  private readonly funFairMapService = inject(FunfairMapService);
  private readonly navService = inject(NavService);
  private readonly storageService = inject(StorageService);
  private readonly funfairCategoryService = inject(FunfairCategoryService);
  private readonly mapNavigationService = inject(MapNavigationService);

  ngOnInit() {
    this.funfairCategoryService.disableFiltering();
    this.isLoading = true;
    this.loadData();
    this.listenForActiveSearch();
  }

  private loadData(): void {
    if (this.isFromBookmark) {
      this.funfairBookmarkService
        .getBookmarkedPOIs$()
        .pipe(
          switchMap((features) =>
            from(this.getCurrentLocation()).pipe(
              map((currentLocation) =>
                this.funFairMapService.mapFeaturesToPoiWithDistance(
                  features,
                  currentLocation ?? undefined,
                  this.categoryName,
                ),
              ),
            ),
          ),
          map((poisWithDistance) =>
            [...poisWithDistance].sort(
              (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity),
            ),
          ),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe(async (sorted) => {
          this.funfairItems = sorted;
          const ids = sorted.map((x) => x.poi.id);
          await this.funFairMapService.setHighlighting(PredefinedCategory.favorites, ids);
          this.isLoading = false;
        });
    } else {
      this.funFairMapService
        .getFunFairData(this.categoryId)
        .pipe(
          switchMap((data) => {
            const pois: Poi[] = data?.poi ?? [];
            return from(this.getCurrentLocation()).pipe(
              map((currentLocation) =>
                pois.map((poi) => this.calculatePoiDistance(poi, currentLocation ?? undefined)),
              ),
            );
          }),
          map((poisWithDistance) => poisWithDistance.filter(Boolean)),
          map((poisWithDistance) =>
            [...poisWithDistance].sort(
              (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity),
            ),
          ),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe(async (sorted) => {
          this.funfairItems = sorted;
          await this.highlightCategory(this.categoryId);
          this.isLoading = false;
        });
    }
  }

  private async getCurrentLocation(): Promise<{ lat: number; long: number } | null> {
    const permissionState = await firstValueFrom(
      this.geolocationService.permissionState$.pipe(take(1)),
    );

    if (permissionState === SimplifiedPermissionState.granted) {
      this.usingCurrentLocation = true;

      return await firstValueFrom(
        this.geolocationService.currentLocation$.pipe(
          filter((location) => !!location),
          take(1),
        ),
      );
    } else {
      this.usingCurrentLocation = false;

      const center = this.mapService.getCurrentCenter();
      if (center) {
        return center;
      }
      return null;
    }
  }

  async pop() {
    this.funfairCategoryService.enableFiltering();
    this.mapNavigationService.setSearchQuery('');
    this.mapNavigationService.setIsOnCategoryListPage(false);
    this.mapNavigationService.setUpdateMap(
      '',
      '',
      [PageType.filterList],
      PageType.filterList,
      this.selectedCategoryId ?? '',
      false,
    );
    this.selectedCategoryIds =
      (await this.storageService.getObject(StorageKeyType.SPECIAL_MAP)) ?? [];

    if (this.categories.length > 0) {
      this.mapNavigationService.setFilterCategories(this.categories);
    }
    await this.navService.pushPage(
      this.funfairConfig.initialMapModalComponent,
      {
        categories: this.categories,
        selectedCategoryIds: this.selectedCategoryIds,
      },
      {
        animated: true,
        direction: 'back',
      },
    );
  }

  async doRefresh(event: RefresherCustomEvent): Promise<void> {
    this.poiFeedItems = [];
    void event.target.complete();
  }

  private calculatePoiDistance(
    poi: Poi,
    currentLocation?: { lat: number; long: number },
  ): PoiWithDistance {
    const distance = currentLocation
      ? getDistance(
          { latitude: currentLocation.lat, longitude: currentLocation.long },
          {
            latitude: poi.location.coordinates.latitude,
            longitude: poi.location.coordinates.longitude,
          },
        )
      : undefined;

    return new PoiWithDistance(poi, distance);
  }

  async highlightCategory(
    categoryId: string | null,
    selectedCategories: string[] | null = null,
  ): Promise<void> {
    await this.funFairMapService.setHighlighting(categoryId, selectedCategories);
  }

  private listenForActiveSearch() {
    this.mapNavigationService.searchState$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((searchState) => (this.searchActive = searchState));
  }
}

import { Component, inject, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { IonContent, IonHeader, ModalController } from '@ionic/angular/standalone';
import {
  ActionButtonBarComponent,
  CustomButtonColorScheme,
  CustomButtonType,
  CustomModalHeaderComponent,
  GeneralIconComponent,
  IconColor,
  IconFontSize,
  IconType,
  MapDetailsSkeletonComponent,
  SeparationLineComponent,
} from '@sw-code/urbo-ui';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import {
  BrowserService,
  Category,
  ImageService,
  MapInteractionService,
  MapNavigationService,
  MapShareService,
  MapsNavigationService,
  NavService,
  PageType,
  PoiWithDistance,
} from '@sw-code/urbo-core';
import { finalize, take } from 'rxjs';
import { SlideData } from 'photoswipe';
import { FunfairPoiListPageComponent } from '../funfair-poi-list/funfair-poi-list-page.component';
import { PredefinedCategory } from '../../models/funfair-category.model';
import { FunfairCategoryService } from '../../services/funfair-category.service';
import { DataService } from '../../services/geojson-data.service';
import { FunfairBookmarkService } from '../../services/funfair-bookmark.service';
import { FUNFAIR_CONFIG } from '../../funfair-tokens';
import { FunfairMapService } from '../../services/funfair-map.service';

@Component({
  selector: 'lib-fun-fair-map-details',
  templateUrl: './funfair-map-details-page.component.html',
  styleUrls: ['./funfair-map-details-page.component.scss'],
  imports: [
    IonHeader,
    CustomModalHeaderComponent,
    TranslocoDirective,
    IonContent,
    ActionButtonBarComponent,
    SeparationLineComponent,
    GeneralIconComponent,
    MapDetailsSkeletonComponent,
  ],
})
export class FunfairMapDetailsPageComponent implements OnInit, OnChanges {
  @Input({ required: true }) poiId = '';
  @Input({ required: true }) categoryName = '';
  @Input({ required: true }) categories: Category[] = [];
  @Input({ required: true }) categoryId = '';
  @Input() poiWithDistance?: PoiWithDistance;
  @Input() isFromBookmark = false;
  @Input() isFromSearch = false;
  @Input() expandModal = false;

  loading = true;
  isBookmarked = false;

  private readonly funfairBookmarkService = inject(FunfairBookmarkService);
  private readonly mapsNavigationService = inject(MapsNavigationService);
  private readonly browserService = inject(BrowserService);
  private readonly mapInteractionService = inject(MapInteractionService);
  private readonly mapNavigationService = inject(MapNavigationService);
  private readonly modalCtrl = inject(ModalController);
  private readonly navService = inject(NavService);
  private readonly imageService = inject(ImageService);
  private readonly categoryService = inject(FunfairCategoryService);
  private readonly dataService = inject(DataService);
  private readonly funfairConfig = inject(FUNFAIR_CONFIG);
  private readonly funfairMapService = inject(FunfairMapService);
  private readonly mapShareService = inject(MapShareService);
  private readonly translocoService = inject(TranslocoService);

  protected readonly iconColor = IconColor;

  async ngOnInit() {
    this.categoryService.disableFiltering();
    this.isBookmarked = await this.funfairBookmarkService.isPOIBookmarked(this.poiId);

    void Promise.resolve().then(() => {
      this.mapNavigationService.setIsOnCategoryDetailsPage(true);
      this.mapNavigationService.setIsOnCategoryListPage(false);
    });

    this.mapNavigationService.popPageDetails$.pipe(take(1)).subscribe(async () => {
      await this.pop();
    });

    await this.panToCurrentPositionOnModalOpen();

    await this.highlightPoi();

    if (this.expandModal) {
      await this.expandModalToFull();
    }

    this.tryLoad();
  }

  async sharePoiLink(): Promise<void> {
    const poi = this.poiWithDistance?.poi;
    if (!poi) return;

    const categoryId = poi.categories?.[0]?.id ?? poi.categories?.[0]?.sourceCategory ?? '';
    const url = this.mapShareService.buildPoiShareUrl(
      categoryId,
      poi.id,
      'special',
      this.categoryName,
      poi.name,
    );

    this.translocoService
      .selectTranslate('feature_funfair.map_details.share_content', {
        title: poi.name,
        url: url,
      })
      .pipe(take(1))
      .subscribe(async (content) => {
        await this.mapShareService.sharePoiLink(
          categoryId,
          poi.id,
          'special',
          poi.categories[0].sourceCategory ?? '',
          poi.name,
          content,
        );
      });
  }

  async toggleBookmark() {
    if (!this.poiId) return;

    if (this.isBookmarked) {
      await this.funfairBookmarkService.removeBookmark(this.poiId);
    } else {
      await this.dataService.ensureGeoJSONDataLoaded();
      const feature = await this.dataService.getFeatureById(this.poiId);

      if (!feature) {
        console.error('toggleBookmark: Feature not found for id:', this.poiId);
        return;
      }

      await this.funfairBookmarkService.addBookmark(feature);
    }

    this.isBookmarked = !this.isBookmarked;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['poiId']?.currentValue) {
      this.tryLoad(true);
    }
  }

  private tryLoad(force = false) {
    if (!this.poiId) return;
    if (!force && this.poiWithDistance) return;

    this.loading = true;

    this.getPoiWithDistanceById();
  }

  getPoiWithDistanceById() {
    const currentLocation: { lat: number; long: number } | null = null;

    this.funfairMapService
      .getPoiWithDistanceById(this.poiId, currentLocation)
      .pipe(
        take(1),
        finalize(async () => {
          await this.highlightPoi();
        }),
      )
      .subscribe({
        next: (poiWithDistance) => {
          this.poiWithDistance = poiWithDistance ?? undefined;

          if (this.poiWithDistance?.poi) {
            this.mapNavigationService.setUpdateMap(
              this.poiWithDistance.poi.categories?.[0]?.id ?? '',
              this.poiWithDistance.poi.id,
              [PageType.poiDetails],
              PageType.poiDetails,
              this.poiWithDistance.poi.name ?? '',
              false,
            );
          }
        },
        error: (err) => {
          console.error('[FunfairDetails] Failed to load POI by id', this.poiId, err);
        },
        complete: async () => {
          this.loading = false;
          await this.panToCurrentPositionOnModalOpen();
        },
      });
  }

  async pop() {
    this.mapNavigationService.setIsOnCategoryDetailsPage(false);
    this.dataService.setSelectedCategories(PredefinedCategory.all);
    await this.mapInteractionService.flyToCenter({
      lat: this.funfairConfig.map.center[1],
      lon: this.funfairConfig.map.center[0],
    });

    if (this.isFromSearch) {
      await this.navService.popPage();
    } else {
      if (this.isFromBookmark) {
        await this.navService.pushPage(
          FunfairPoiListPageComponent,
          {
            categoryName: 'favorites',
            categoryId: 'feature_funfair.map.category_list.categories.favorites',
            categories: [],
            isFromBookmark: true,
          },
          {
            animated: true,
            direction: 'back',
          },
        );
      } else {
        await this.navService.pushPage(
          FunfairPoiListPageComponent,
          {
            categoryId: this.poiWithDistance?.poi.categories[0].sourceCategory ?? '',
            categories: this.categories,
            categoryName: this.categoryName,
          },
          {
            animated: true,
            direction: 'back',
          },
        );
      }
    }
  }

  async close() {
    this.mapNavigationService.setIsOnCategoryDetailsPage(false);
    this.mapNavigationService.setUpdateMap(
      this.poiWithDistance?.poi?.categories?.[0]?.id ?? '',
      this.poiWithDistance?.poi?.id ?? '',
      [PageType.poiDetails],
      PageType.poiDetails,
      this.poiWithDistance?.poi?.name ?? '',
      true,
    );
    await this.collapseSheet(this.modalCtrl);
  }

  private async expandModalToFull(): Promise<void> {
    const modal = await this.modalCtrl.getTop().catch(() => null);
    if (modal && typeof modal.setCurrentBreakpoint === 'function') {
      await modal.setCurrentBreakpoint(1);
    }
  }

  private async collapseSheet(modalCtrl: ModalController, bp = 0.22) {
    const modal = await modalCtrl.getTop().catch(() => null);
    if (typeof modal?.setCurrentBreakpoint === 'function') {
      await modal.setCurrentBreakpoint(bp);
    }
  }

  openPoiUrl() {
    if (!this.poiWithDistance?.poi?.url) {
      return;
    }
    void this.browserService.openBrowser(this.poiWithDistance?.poi.url);
  }

  async navigateToLocation(): Promise<void> {
    if (!this.poiWithDistance?.poi?.location.coordinates) {
      return;
    }

    await this.mapsNavigationService.navigateToLocation(
      this.poiWithDistance?.poi.location.coordinates.latitude,
      this.poiWithDistance?.poi.location.coordinates.longitude,
    );
  }

  get lightboxSlides(): SlideData[] {
    const imgs = this.poiWithDistance?.poi?.images ?? [];
    return imgs
      .filter((img) => !!this.imageService.getHighResImageUrl(img))
      .map<SlideData>((img) => ({
        src: this.imageService.getHighResImageUrl(img) ?? '',
        width: img.highRes?.width ? img.highRes.width : undefined,
        height: img.highRes?.height ? img.highRes.height : undefined,
        alt: img.description ?? undefined,
      }));
  }

  get previewImageSrc(): string | null {
    const first = this.poiWithDistance?.poi?.images?.[0];
    return first ? this.imageService.getThumbnailImageUrl(first) : null;
  }

  async panToCurrentPositionOnModalOpen() {
    try {
      if (this.poiWithDistance?.poi) {
        await this.mapInteractionService.flyToPoi({
          lat: this.poiWithDistance.poi.location.coordinates.latitude,
          lng: this.poiWithDistance.poi.location.coordinates.longitude,
        });
      }
    } catch (error) {
      console.error('Error in panToCurrentPositionOnModalOpen:', error);
    }
  }

  private async highlightPoi() {
    await this.funfairMapService.setHighlighting(
      this.poiWithDistance?.poi.categories[0].sourceCategory ?? '',
      this.poiWithDistance?.poi.id ?? '',
    );
  }

  protected readonly iconFontSize = IconFontSize;
  protected readonly iconType = IconType;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
}

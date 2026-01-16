import { Component, inject, Input, OnInit } from '@angular/core';
import {
  ActionButtonBarComponent,
  CondensedHeaderLayoutComponent,
  CustomButtonColorScheme,
  CustomButtonType,
  GeneralIconComponent,
  IconColor,
  IconFontSize,
  IconType,
  LightboxDirective,
  MapDetailsSkeletonComponent,
  SeparationLineComponent,
} from '@sw-code/urbo-ui';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import {
  BrowserService,
  Category,
  ImageService,
  MapShareService,
  PoiWithDistance,
} from '@sw-code/urbo-core';
import { ActivatedRoute, Router } from '@angular/router';
import { take } from 'rxjs';
import { SlideData } from 'photoswipe';
import { DataService } from '../../services/geojson-data.service';
import { FunfairBookmarkService } from '../../services/funfair-bookmark.service';
import { FunfairMapService } from '../../services/funfair-map.service';

@Component({
  selector: 'lib-fun-fair-search-details',
  templateUrl: './funfair-search-details-page.component.html',
  styleUrls: ['./funfair-search-details-page.component.scss'],
  imports: [
    TranslocoDirective,
    ActionButtonBarComponent,
    CondensedHeaderLayoutComponent,
    SeparationLineComponent,
    GeneralIconComponent,
    LightboxDirective,
    MapDetailsSkeletonComponent,
  ],
})
export class FunfairSearchDetailsPageComponent implements OnInit {
  @Input({ required: true }) poiId = '';
  @Input({ required: true }) categoryName = '';
  @Input({ required: true }) categories: Category[] = [];
  @Input({ required: true }) categoryId = '';
  @Input() poiWithDistance?: PoiWithDistance;
  @Input() isFromBookmark = false;
  @Input() expandModal = false;

  loading = true;
  isBookmarked = false;

  private readonly funfairBookmarkService = inject(FunfairBookmarkService);
  private readonly browserService = inject(BrowserService);
  private readonly imageService = inject(ImageService);
  private readonly router = inject(Router);
  private readonly dataService = inject(DataService);
  private readonly funfairMapService = inject(FunfairMapService);
  private readonly mapShareService = inject(MapShareService);
  private readonly translocoService = inject(TranslocoService);
  private readonly route = inject(ActivatedRoute);

  protected readonly iconColor = IconColor;

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const poiId = params.get('id');
      if (poiId) {
        this.poiId = poiId;
        this.getPoiWithDistanceById();
      }
    });
  }

  async sharePoiLink(): Promise<void> {
    const poi = this.poiWithDistance?.poi;
    if (!poi) return;

    const categoryId = poi.categories?.[0]?.id ?? poi.categories?.[0]?.sourceCategory ?? '';

    this.translocoService
      .selectTranslate('feature_funfair.map_details.share_content', {
        title: poi.name,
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

  getPoiWithDistanceById() {
    const currentLocation: { lat: number; long: number } | null = null;

    this.funfairMapService
      .getPoiWithDistanceById(this.poiId, currentLocation)
      .pipe(take(1))
      .subscribe({
        next: async (poiWithDistance) => {
          this.poiWithDistance = poiWithDistance ?? undefined;
          this.isBookmarked = await this.funfairBookmarkService.isPOIBookmarked(this.poiId);
        },
        error: (err) => {
          console.error('[FunfairDetails] Failed to load POI by id', this.poiId, err);
        },
        complete: () => {
          this.loading = false;
        },
      });
  }

  openPoiUrl() {
    if (!this.poiWithDistance?.poi?.url) {
      return;
    }
    void this.browserService.openBrowser(this.poiWithDistance?.poi.url);
  }

  get lightboxSlides(): SlideData[] {
    const imgs = this.poiWithDistance?.poi?.images ?? [];
    return imgs
      .filter((img) => !!this.imageService.getHighResImageUrl(img))
      .map<SlideData>((img) => ({
        src: img.highRes?.filename,
      }));
  }

  async openInMap(): Promise<void> {
    const poi = this.poiWithDistance?.poi;
    if (!poi) return;

    await this.router.navigate(['/map'], {
      replaceUrl: true,
      queryParams: {
        mode: 'special',
        pageType: 'poiDetails',
        poiId: poi.id,
        categoryId: poi.categories?.[0]?.sourceCategory ?? '',
        categoryName: poi.name ?? '',
      },
    });
  }

  protected readonly iconFontSize = IconFontSize;
  protected readonly iconType = IconType;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
}

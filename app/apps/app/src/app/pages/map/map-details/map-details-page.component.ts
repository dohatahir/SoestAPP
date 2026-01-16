import { AsyncPipe } from '@angular/common';
import { Component, inject, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonHeader, ModalController } from '@ionic/angular/standalone';
import { TranslocoDirective, TranslocoPipe, TranslocoService } from '@jsverse/transloco';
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
  PoiService,
  PoiWithDistance,
  TitleService,
  TranslationService,
} from '@sw-code/urbo-core';
import {
  ActionButtonBarComponent,
  CondensedHeaderLayoutComponent,
  CustomButtonColorScheme,
  CustomButtonType,
  CustomModalHeaderComponent,
  GeneralIconComponent,
  IconColor,
  IconFontSize,
  IconType,
  LightboxDirective,
  LocalizedTimeDistancePipePipe,
  MapDetailsSkeletonComponent,
  SeparationLineComponent,
} from '@sw-code/urbo-ui';
import { SlideData } from 'photoswipe';
import { finalize, take } from 'rxjs';
import { PoiListPageComponent } from '../poi-list/poi-list-page.component';

@Component({
  selector: 'app-map-details',
  templateUrl: './map-details-page.component.html',
  styleUrls: ['./map-details-page.component.scss'],
  imports: [
    IonHeader,
    CustomModalHeaderComponent,
    TranslocoDirective,
    IonContent,
    ActionButtonBarComponent,
    CondensedHeaderLayoutComponent,
    SeparationLineComponent,
    GeneralIconComponent,
    LightboxDirective,
    MapDetailsSkeletonComponent,
    TranslocoPipe,
    LocalizedTimeDistancePipePipe,
    AsyncPipe,
  ],
})
export class MapDetailsPageComponent implements OnInit, OnChanges {
  @Input({ required: true }) poiId = '';
  @Input({ required: true }) categoryName = '';
  @Input({ required: true }) categories: Category[] = [];
  @Input({ required: true }) categoryId = '';
  @Input() fromSearch = false;
  poiWithDistance?: PoiWithDistance;
  loading = true;
  private readonly route = inject(ActivatedRoute);
  private readonly poiService = inject(PoiService);
  private readonly mapsNavigationService = inject(MapsNavigationService);
  private readonly browserService = inject(BrowserService);
  private readonly translationService = inject(TranslationService);
  private readonly titleService = inject(TitleService);
  private readonly mapNavigationService = inject(MapNavigationService);
  private readonly modalCtrl = inject(ModalController);
  private readonly navService = inject(NavService);
  private readonly imageService = inject(ImageService);
  private readonly mapInteractionService = inject(MapInteractionService);
  private readonly router = inject(Router);
  private readonly mapShareService = inject(MapShareService);
  private readonly translocoService = inject(TranslocoService);
  protected readonly iconColor = IconColor;

  ngOnInit() {
    void Promise.resolve().then(() => {
      this.mapNavigationService.setIsOnCategoryDetailsPage(true);
      this.mapNavigationService.setIsOnCategoryListPage(false);
    });

    this.mapNavigationService.popPageDetails$.pipe(take(1)).subscribe(async () => {
      await this.pop();
    });
    if (this.poiId) {
      this.loadPoiDetails(this.poiId);
    } else {
      this.route.paramMap.subscribe((params) => {
        const poiId = params.get('id');
        if (poiId) {
          this.loadPoiDetails(poiId);
        }
      });
    }
    this.tryLoad();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['poiId']?.currentValue) {
      this.tryLoad(true);
    }
  }

  async sharePoiLink(): Promise<void> {
    const poi = this.poiWithDistance?.poi;
    if (!poi) return;

    const categoryId = poi.categories?.[0]?.id ?? '';
    const mode = this.mapInteractionService.getMode();

    const url = this.mapShareService.buildPoiShareUrl(
      categoryId,
      poi.id,
      mode,
      this.categoryName,
      poi.name,
    );

    this.translocoService
      .selectTranslate('map.details.share_content', { title: poi.name, url: url })
      .pipe(take(1))
      .subscribe(async (content) => {
        await this.mapShareService.sharePoiLink(
          categoryId,
          poi.id,
          mode,
          this.categoryName,
          poi.name,
          content,
        );
      });
  }

  private tryLoad(force = false) {
    if (!this.poiId) return;
    if (!force && this.poiWithDistance) return;
    this.loadPoiDetails(this.poiId);
  }

  async pop() {
    this.mapNavigationService.setIsOnCategoryDetailsPage(false);

    if (this.fromSearch) {
      await this.navService.popPage();
      return;
    }

    this.mapNavigationService.setUpdateMap(
      this.poiWithDistance?.poi.categories?.[0]?.id ?? '',
      this.poiWithDistance?.poi?.id ?? '',
      [PageType.poiList],
      PageType.poiList,
      this.poiWithDistance?.poi?.name ?? '',
      false,
    );

    await this.navService.pushPage(PoiListPageComponent, {
      categoryId: this.poiWithDistance?.poi?.categories?.[0]?.id,
      categories: this.categories,
      categoryName: this.categoryName,
    });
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

  loadPoiDetails(id: string) {
    this.loading = true;
    this.poiService
      .getPoiById(id)
      .pipe(
        take(1),
        finalize(() => {
          this.loading = false;
        }),
      )
      .subscribe((poiWithDistance: PoiWithDistance) => {
        this.poiWithDistance = poiWithDistance;
        this.updateTitle();

        this.mapNavigationService.setUpdateMap(
          this.poiWithDistance?.poi?.categories?.[0]?.id ?? '',
          this.poiWithDistance?.poi?.id ?? '',
          [PageType.poiDetails],
          PageType.poiDetails,
          this.poiWithDistance?.poi?.name ?? '',
          false,
        );
      });
  }

  getLocalizedCategoryNames(): string {
    if (
      !this.poiWithDistance?.poi?.categories ||
      this.poiWithDistance?.poi.categories.length === 0
    ) {
      return '';
    }

    return this.poiWithDistance?.poi.categories
      .map((category) => category.getLocalizedName(this.translationService.getCurrentLocale()))
      .filter((name) => !!name)
      .join(', ');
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

  private updateTitle() {
    if (this.poiWithDistance?.poi) {
      this.titleService.setTitle(this.poiWithDistance?.poi.name);
    }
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

  async openInMap(): Promise<void> {
    const poi = this.poiWithDistance?.poi;
    if (!poi) return;

    this.mapNavigationService.setUpdateMap(
      poi.categories?.[0]?.id ?? '',
      poi.id,
      [PageType.poiDetails],
      PageType.poiDetails,
      poi.name ?? '',
      false,
    );

    await this.router.navigateByUrl('/map', { replaceUrl: true });
  }

  protected readonly iconFontSize = IconFontSize;
  protected readonly iconType = IconType;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
}

import {
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  Type,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  InfiniteScrollCustomEvent,
  IonContent,
  IonHeader,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonSkeletonText,
} from '@ionic/angular/standalone';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  Category,
  CORE_MODULE_CONFIG,
  FeedItem,
  FeedItemLayoutType,
  GeolocationService,
  IFeedCardComponent,
  MapNavigationService,
  MapService,
  NavService,
  Poi,
  PoiFeedItem,
  PoiService,
  PoiWithDistance,
  SimplifiedPermissionState,
} from '@sw-code/urbo-core';
import {
  CustomButtonType,
  CustomModalHeaderComponent,
  CustomSelectableIconTextButton,
  NotificationCardComponent,
  SeparationLineComponent,
  ShowGeolocationRequestDirective,
} from '@sw-code/urbo-ui';
import { filter, firstValueFrom, take } from 'rxjs';
import { CategoryFilterComponent } from '../components/category-filter/category-filter.component';
import { PoiCardComponent } from '../components/poi-card/poi-card.component';

@Component({
  selector: 'app-search-page',
  templateUrl: './search-page.component.html',
  styleUrls: ['./search-page.component.scss'],
  imports: [
    TranslocoDirective,
    IonHeader,
    IonContent,
    CustomModalHeaderComponent,
    NotificationCardComponent,
    PoiCardComponent,
    IonSkeletonText,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    ShowGeolocationRequestDirective,
    SeparationLineComponent,
  ],
})
export class SearchPageComponent implements OnInit {
  @ViewChild('infiniteScroll') infiniteScroll!: IonInfiniteScroll;
  @Input() searchTerm = '';
  @Input() allPois: Poi[] = [];
  @Input() modulePois: Poi[] = [];
  @Input() hardcodedCategoryPois: Poi[] = [];
  @Input() categories: Category[] = [];
  @Output() closeClicked = new EventEmitter<void>();

  private allKnownPoisWithDistance: PoiWithDistance[] = [];

  poiFeedItems: PoiWithDistance[] = [];
  displayedItems: PoiWithDistance[] = [];

  isLoading = true;
  usingCurrentLocation = false;
  page = 1;
  pageSize = 10;

  protected readonly customButtonType = CustomButtonType;
  protected geolocationService = inject(GeolocationService);
  permissionButton: CustomSelectableIconTextButton[] = [
    {
      icon: 'open_in_new',
      text: 'map.location_permission_card.open',
      selected: false,
      applySelectionStyle: false,
      onSelect: async () => await this.geolocationService.requestPermissions(),
    },
  ];

  private readonly poiService = inject(PoiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly mapService = inject(MapService);
  private readonly mapNavigationService = inject(MapNavigationService);
  private readonly navService = inject(NavService);
  private readonly config = inject(CORE_MODULE_CONFIG);

  ngOnInit() {
    this.setupLocationSubscription();

    void this.initializeAllPoisWithDistance().then(() => {
      this.mapNavigationService.debouncedSearchQuery$
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(async (term) => {
          this.searchTerm = (term ?? '').toLowerCase().trim();
          await this.performSearch();
        });

      void this.performSearch();
    });
  }

  private async initializeAllPoisWithDistance(): Promise<void> {
    const currentLocation = await this.getCurrentLocation();

    const mergedPois: Poi[] = [
      ...(this.allPois ?? []),
      ...(this.modulePois ?? []),
      ...(this.hardcodedCategoryPois ?? []),
    ];
    const uniqueById = new Map<string, Poi>();
    for (const poi of mergedPois) {
      if (poi?.id && !uniqueById.has(poi.id)) uniqueById.set(poi.id, poi);
    }

    const list = Array.from(uniqueById.values()).map((poi) =>
      this.poiService.calculatePoiDistance(poi, currentLocation ?? undefined),
    );

    this.allKnownPoisWithDistance = [...list].sort(
      (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity),
    );
  }

  async performSearch(term?: string) {
    if (term !== undefined) {
      this.mapNavigationService.setSearchQuery(term ?? '');
      this.searchTerm = (term ?? '').toLowerCase().trim();
    }

    this.isLoading = true;
    this.resetPagination();

    const searchTermToUse = this.searchTerm.toLowerCase().trim();

    this.poiFeedItems = this.allKnownPoisWithDistance.filter((pwd) => {
      const poi = pwd.poi;
      const name = (poi.name || '').toLowerCase();
      const description = (poi.description || '').toLowerCase();
      const street = (poi.location?.street || '').toLowerCase();

      const categoryText = (poi.categories ?? [])
        .flatMap((cat) => [
          cat.id ?? '',
          cat.sourceCategory ?? '',
          ...(cat.localizedNames ?? []).map((ln) => ln?.value ?? ''),
        ])
        .filter((s) => !!s)
        .join(' ')
        .toLowerCase();

      return (
        name.includes(searchTermToUse) ||
        description.includes(searchTermToUse) ||
        street.includes(searchTermToUse) ||
        categoryText.includes(searchTermToUse)
      );
    });
    this.displayedItems = this.paginate(this.poiFeedItems);

    this.isLoading = false;
  }

  loadData(event: InfiniteScrollCustomEvent) {
    this.page++;
    const newItems = this.paginate(this.poiFeedItems);
    this.displayedItems = [...this.displayedItems, ...newItems];

    void event.target.complete();

    if (this.displayedItems.length >= this.poiFeedItems.length) {
      event.target.disabled = true;
    }
  }

  pop() {
    this.mapNavigationService.setSearchQuery('');
    void this.navService.pushPage(
      CategoryFilterComponent,
      {
        categories: this.categories,
      },
      {
        animated: true,
        direction: 'back',
      },
    );
  }

  private setupLocationSubscription() {
    this.geolocationService.permissionState$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((state) => state !== undefined),
        take(1),
      )
      .subscribe((permissionState) => {
        this.usingCurrentLocation = permissionState === SimplifiedPermissionState.granted;
      });
  }

  private async getCurrentLocation(): Promise<{
    lat: number;
    long: number;
  } | null> {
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
      return this.mapService.getCurrentCenter();
    }
  }

  private paginate(data: PoiWithDistance[]): PoiWithDistance[] {
    if (!data || data.length === 0) return [];
    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    return data.slice(start, end);
  }

  private resetPagination() {
    this.page = 1;
    this.displayedItems = [];
    if (this.infiniteScroll) {
      this.infiniteScroll.disabled = false;
    }
  }

  getPoiFeedItem(poiWithDistance: PoiWithDistance): PoiFeedItem {
    if (this.config.poiCardComponent && this.config.poiForYouComponent) {
      return Poi.createFeedItem(poiWithDistance, {
        cardComponent: this.config.poiCardComponent,
        forYouComponent: this.config.poiForYouComponent,
      });
    }
    return {
      id: poiWithDistance.poi.id,
      icon: 'map',
      moduleId: 'map',
      baseRoutePath: 'map',
      moduleName: 'tabs.map.title',
      pluralModuleName: 'tabs.map.title',
      relevancy: 0,
      title: poiWithDistance.poi.name,
      street: poiWithDistance.poi.location.street,
      creationDate: new Date(poiWithDistance.poi.dateModified),
      categories: poiWithDistance.poi.categories,
      distance: poiWithDistance.distance,
      layoutType: FeedItemLayoutType.card,
      geoCoordinates: poiWithDistance.poi.location.coordinates,
      cardComponent: PoiCardComponent as Type<IFeedCardComponent<FeedItem>>,
      forYouComponent: PoiCardComponent as Type<IFeedCardComponent<FeedItem>>,
    };
  }
}

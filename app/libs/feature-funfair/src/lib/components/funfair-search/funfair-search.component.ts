import {
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import {
  InfiniteScrollCustomEvent,
  IonContent,
  IonHeader,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
} from '@ionic/angular/standalone';
import { TranslocoDirective } from '@jsverse/transloco';
import { CustomModalHeaderComponent } from '@sw-code/urbo-ui';
import { DataService } from '../../services/geojson-data.service';
import { Feature, Geometry } from 'geojson';
import { Properties } from '../../models/feature.model';
import { MapNavigationService, PoiWithDistance } from '@sw-code/urbo-core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { FunfairMapService } from '../../services/funfair-map.service';
import { firstValueFrom } from 'rxjs';
import { FunfairPoiCardComponent } from '../fun-fair-poi-card/funfair-poi-card.component';

type SearchListItem = {
  id: string;
  title: string;
  categoryName: string;
  street?: string;
  poiWithDistance: PoiWithDistance | undefined;
};

@Component({
  imports: [
    IonContent,
    IonHeader,
    TranslocoDirective,
    CustomModalHeaderComponent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    FunfairPoiCardComponent,
  ],
  selector: 'lib-funfair-search',
  templateUrl: './funfair-search.component.html',
  styleUrls: ['./funfair-search.component.scss'],
})
export class FunfairSearchComponent implements OnInit {
  @ViewChild('infiniteScroll') infiniteScroll!: IonInfiniteScroll;
  @Output() closeClicked = new EventEmitter<void>();
  @Output() featureClicked = new EventEmitter<PoiWithDistance | null>();

  allPois: SearchListItem[] = [];
  searchResult?: SearchListItem[];
  displayedPois: SearchListItem[] = [];
  page = 1;
  pageSize = 10;
  searchTerm = '';
  searchActive: boolean = false;

  private readonly dataService = inject(DataService);
  private readonly mapNavigationService = inject(MapNavigationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly funfairMapService = inject(FunfairMapService);

  ngOnInit() {
    this.mapNavigationService.debouncedSearchQuery$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async (term) => {
        this.searchTerm = term;
      });
    this.listenForActiveSearch();
  }

  async performSearch(term: string) {
    this.mapNavigationService.setSearchQuery(term);
    this.searchTerm = term.toLowerCase().trim();

    this.resetPagination();

    if (!this.searchTerm) {
      this.searchResult = [];
      this.displayedPois = [];
      if (this.infiniteScroll) this.infiniteScroll.disabled = true;
      return;
    }

    const featuresFound = await this.dataService.searchFeaturesByValues(this.searchTerm);
    this.searchResult = await this.buildItems(featuresFound);

    this.displayedPois = this.paginate(this.searchResult);
    if (this.infiniteScroll) {
      this.infiniteScroll.disabled = this.displayedPois.length >= this.searchResult.length;
    }
  }

  loadData(event: InfiniteScrollCustomEvent) {
    this.page++;
    const newItems = this.paginate(this.searchResult ?? this.allPois);
    this.displayedPois = [...this.displayedPois, ...newItems];

    void event.target.complete();

    const total = (this.searchResult ? this.searchResult.length : this.allPois.length) || 0;
    if (this.displayedPois.length >= total) {
      event.target.disabled = true;
    }
  }

  private paginate(data: SearchListItem[] | undefined): SearchListItem[] {
    if (!data) return [];
    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    return data.slice(start, end);
  }

  private resetPagination() {
    this.page = 1;
    this.displayedPois = [];
  }

  private async buildItems(features: Feature<Geometry, Properties>[]): Promise<SearchListItem[]> {
    return await Promise.all(
      features.map(async (feature) => {
        const id =
          String(feature.properties['id'] ?? feature.id ?? '').trim() || String(feature.id ?? '');
        const title = String(feature.properties['name'] ?? '').trim();
        const categoryName = String(feature.properties['category'] ?? '').trim();
        const street = feature.properties['street'] ? String(feature.properties['street']) : '';

        const pwd = await firstValueFrom(this.funfairMapService.getPoiWithDistanceById(id));
        return {
          id,
          title,
          categoryName,
          street,
          poiWithDistance: pwd ?? undefined,
        };
      }),
    );
  }

  private listenForActiveSearch() {
    this.mapNavigationService.searchState$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((searchState) => (this.searchActive = searchState));
  }
}

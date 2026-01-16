import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Poi } from '../../models/poi.model';
import { PoiAdapter } from '../../poi.adapter';
import { TableColumn } from '@sw-code/urbo-cms-ui';
import { ConfirmationService } from 'primeng/api';
import { Permission } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-pois-page',
  templateUrl: './pois.component.html',
  standalone: false,
})
export class PoisComponent implements OnInit {
  private readonly poiService = inject(PoiAdapter);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly confirmationService = inject(ConfirmationService);

  protected readonly Permission = Permission;

  readonly rows: number = 10;
  pois: Poi[] = [];
  cols: Array<TableColumn<Poi>> = [
    { field: 'name', header: 'Name', type: 'text' },
    { field: 'location.street', header: 'Street', type: 'text' },
    { field: 'location.postalCode', header: 'PLZ', type: 'text' },
    { field: 'location.city', header: 'Stadt', type: 'text' },
    { field: 'location.coordinates.lat', header: 'Breitengrad', type: 'text' },
    { field: 'location.coordinates.long', header: 'Längengrad', type: 'text' },
    { field: 'accessibility.level', header: 'Barrierefreiheit', type: 'text' },
  ];
  totalRecords = 0;
  currentSearchTerm = '';

  currentPage = 0;
  currentRows = this.rows;

  ngOnInit() {
    this.loadData(0, this.rows);
  }

  loadData(page: number, rows: number, searchTerm?: string) {
    if (searchTerm) {
      this.poiService.searchPois(searchTerm, page + 1, rows).subscribe((data) => {
        this.pois = data.items;
        this.totalRecords = data.total;
      });
    } else {
      this.poiService
        .getPois(page, rows)
        .pipe(take(1), takeUntilDestroyed(this.destroyRef))
        .subscribe((data) => {
          this.pois = data.content;
          this.totalRecords = data.totalRecords;
        });
    }
  }

  onPage(event: { first: number; rows: number }) {
    const page = event.first / event.rows;
    this.loadData(page, event.rows, this.currentSearchTerm);
  }

  onSearch(event: string) {
    const searchQuery: string = event;
    this.currentSearchTerm = searchQuery;

    if (searchQuery) {
      this.loadData(0, this.rows, searchQuery);
    } else {
      this.loadData(0, this.rows);
    }
  }

  showPoiDetails(clickedRowData: Poi) {
    void this.router.navigate(['/pois', clickedRowData['id']]);
  }

  confirmDeletePoi(poi: Poi) {
    this.confirmationService.confirm({
      message: `Bist du sicher, dass du den POI "${poi.name}" löschen möchtest?`,
      acceptLabel: 'Ja',
      rejectLabel: 'Nein',
      accept: () => this.deletePoi(poi),
    });
  }

  private deletePoi(poi: Poi) {
    this.poiService
      .deletePoiById(poi.id)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.loadData(this.currentPage, this.currentRows, this.currentSearchTerm);
        },
        error: (err) => {
          console.error('Failed to delete POI', err);
        },
      });
  }

  confirmDeleteAllPois() {
    this.confirmationService.confirm({
      message: 'Bist du sicher, dass du alle POIs löschen möchtest?',
      acceptLabel: 'Ja',
      rejectLabel: 'Nein',
      accept: () => this.deleteAllPois(),
    });
  }

  private deleteAllPois() {
    this.poiService
      .deleteAllPois()
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.loadData(0, this.currentRows, this.currentSearchTerm);
        },
        error: (err) => {
          console.error('Failed to delete all POIs', err);
        },
      });
  }
}

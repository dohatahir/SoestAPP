import { Component, inject, OnInit } from '@angular/core';
import { SortService, TableColumn, UIModule } from '@sw-code/urbo-cms-ui';
import { take } from 'rxjs';
import { Parking } from '../models/parking.model';
import { ParkingAdapter } from '../parking.adapter';
import { Router } from '@angular/router';
import { CurrentSort } from '@sw-code/urbo-cms-core';

@Component({
  templateUrl: './parking-dashboard.component.html',
  imports: [UIModule],
  standalone: true,
})
export class ParkingDashboardComponent implements OnInit {
  parkingAreas?: Parking[];
  rows = 10;
  totalRecords!: number;

  baseCols: Array<TableColumn<Parking>> = [
    { header: 'Name', field: 'displayName', type: 'string' },
    { header: 'Status', field: 'status', type: 'string' },
    { header: 'Kapazität', field: 'parkingCapacity.total', type: 'number' },
    { header: 'Verfügbar', field: 'parkingCapacity.remaining', type: 'number' },
    { header: 'Typ', field: 'parkingType', type: 'string' },
  ];

  private readonly SORTABLE_FIELDS_BASE = ['displayName', 'parkingType'];

  private currentSort: CurrentSort = { field: '', order: 'asc' };
  private readonly sortService = inject(SortService);
  private readonly parkingAdapter = inject(ParkingAdapter);
  private readonly router = inject(Router);

  ngOnInit() {
    this.loadData(0, this.rows);
  }

  loadData(page: number, rows: number, sortField?: string, sortOrder?: string) {
    this.parkingAdapter
      .getParkingAreas(page, rows, sortField, sortOrder)
      .pipe(take(1))
      .subscribe((parking) => {
        this.totalRecords = parking.total;
        this.parkingAreas = parking.items;
      });
  }

  onPage(event: { first: number; rows: number }) {
    const page = event.first / event.rows;
    this.loadData(page, event.rows);
  }

  async showParkingDetails(clickedRowData: Parking) {
    await this.router.navigate(['/parking', clickedRowData['id']]);
  }

  onSort(sortEvent: CurrentSort) {
    this.currentSort = this.sortService.handleSort(sortEvent);
    this.loadData(0, this.rows, this.currentSort.field, this.currentSort.order);
  }

  get cols() {
    return this.sortService.getColumns(this.baseCols, (field: string) => {
      return this.SORTABLE_FIELDS_BASE.includes(field);
    });
  }
}

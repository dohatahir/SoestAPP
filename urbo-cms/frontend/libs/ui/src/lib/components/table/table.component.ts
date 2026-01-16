import { Component, EventEmitter, Input, Output, TemplateRef, OnInit } from '@angular/core';
import { SortDirection, TableColumn } from './table-column.interface';
import { Permission } from '@sw-code/urbo-cms-core';
import { Table } from 'primeng/table';

@Component({
  selector: 'urbo-cms-ui-table',
  templateUrl: './table.component.html',
  styleUrl: 'table.component.scss',
  standalone: false,
})
export class TableComponent<T extends object = object> implements OnInit {
  @Input() data: Array<T> = [];
  @Input() columns: Array<TableColumn<T>> = [];

  @Input() paginator = true;
  @Input() rows = 10;
  @Input() lazy = true;
  @Input() visibleSearch = true;
  @Input() visibleDateRangeFilter = false;
  @Input() rowsPerPageOptions: ReadonlyArray<number> = [10, 25, 50];

  @Input() filterOptions: Array<{ label: string; value: unknown }> = [];
  @Input() totalRecords = 0;
  @Input() selectedFilter: string | null = null;

  @Input() highlightPermission?: Permission;
  @Input() viewPermission?: Permission;
  @Input() editPermission?: Permission;
  @Input() deletePermission?: Permission;
  @Input() createPermission?: Permission;

  @Input() customActionTemplate?: TemplateRef<{ $implicit: T }>;

  @Output() globalFilter = new EventEmitter<string>();
  @Output() pageChange = new EventEmitter<{ first: number; rows: number }>();
  @Output() filterChange = new EventEmitter<string | null>();
  @Output() dateRangeFilterSelected = new EventEmitter<Array<Date>>();
  @Output() createButtonClick = new EventEmitter<void>();
  @Output() sortChange = new EventEmitter<{
    field: Extract<keyof T, string>;
    order: SortDirection;
  }>();

  @Output() view = new EventEmitter<T>();
  @Output() highlight = new EventEmitter<T>();
  @Output() edit = new EventEmitter<T>();
  @Output() delete = new EventEmitter<T>();

  private currentSortField: Extract<keyof T, string> | null = null;
  private currentSortOrder: SortDirection = 'asc';

  globalFilterFields: string[] = [];

  rangeDates?: Array<Date>;

  readonly today = new Date();

  ngOnInit(): void {
    if (!this.lazy) {
      this.globalFilterFields = this.columns.map((c) => c.field as string);
    }
  }

  onGlobalFilter(event: Event, dt: Table): void {
    const value = (event.target as HTMLInputElement).value.toLowerCase();

    if (this.lazy) {
      this.globalFilter.emit(value);
    } else {
      dt.filterGlobal(value, 'contains');
    }
  }

  onFilterChange(): void {
    this.filterChange.emit(this.selectedFilter);
  }

  onPageChange(event: { first: number; rows: number }): void {
    this.pageChange.emit({ first: event.first, rows: event.rows });
  }

  onSort(event: { field: string; order: 1 | -1 }): void {
    const sortField = event.field as Extract<keyof T, string>;

    if (this.currentSortField === sortField) {
      this.currentSortOrder = this.currentSortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.currentSortOrder = 'asc';
    }

    this.currentSortField = sortField;

    this.sortChange.emit({
      field: sortField,
      order: this.currentSortOrder,
    });
  }

  onDateRangeChange(): void {
    if (this.rangeDates?.length === 2) {
      this.dateRangeFilterSelected.emit(this.rangeDates);
    } else {
      this.dateRangeFilterSelected.emit([]);
    }
  }
}

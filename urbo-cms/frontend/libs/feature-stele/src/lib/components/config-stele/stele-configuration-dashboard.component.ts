import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrentSort, Permission } from '@sw-code/urbo-cms-core';
import { Path, SortService, TableColumn, UIModule } from '@sw-code/urbo-cms-ui';
import { MessageService } from 'primeng/api';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { take } from 'rxjs';
import { SteleConfiguration } from '../../models/stele.model';
import { Widget } from '../../models/widget.model';
import { SteleAdapter } from '../../stele.adapter';
import { Router } from '@angular/router';

@Component({
  selector: 'lib-stele-configuration-dashboard',
  templateUrl: './stele-configuration-dashboard.component.html',
  standalone: true,
  imports: [DialogModule, UIModule, FormsModule, CheckboxModule, ToastModule],
  providers: [MessageService],
})
export class SteleConfigurationDashboardComponent implements OnInit {
  steleConfigurations: SteleConfiguration[] = [];
  totalSteleConfigurations = 0;
  rows = 10;
  currentSearchTerm = '';
  displayConfigDialog = false;
  selectedConfig: SteleConfiguration | null = null;
  formSubmitted = false;
  widgets: Widget[] = [];

  configBaseCols: Array<TableColumn<SteleConfiguration>> = [
    { header: 'ID', field: 'id', type: 'text' },
    { header: 'Name', field: 'name', type: 'text' },
  ];

  protected readonly Permission = Permission;
  private readonly CONFIG_SORTABLE_FIELDS: readonly Path<SteleConfiguration>[] = [
    'id',
    'name',
  ] as const;

  private readonly steleAdapter = inject(SteleAdapter);
  private readonly sortService = inject(SortService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.loadSteleConfigurations(0, this.rows);
  }

  get configCols() {
    return this.sortService.getColumns(this.configBaseCols, this.CONFIG_SORTABLE_FIELDS);
  }

  loadSteleConfigurations(page: number, rows: number): void {
    if (this.currentSearchTerm) {
      this.loadSteleConfigurationsWithSearch(page, rows);
    } else {
      this.loadSteleConfigurationsWithoutSearch(page, rows);
    }
  }

  private loadSteleConfigurationsWithSearch(page: number, rows: number): void {
    this.steleAdapter
      .searchSteleConfiguration(this.currentSearchTerm, page + 1, rows)
      .pipe(take(1))
      .subscribe((data) => {
        this.steleConfigurations = data.items;
        this.totalSteleConfigurations = data.total;
      });
  }

  private loadSteleConfigurationsWithoutSearch(page: number, rows: number): void {
    this.steleAdapter
      .getSteleConfigurations(page, rows)
      .pipe(take(1))
      .subscribe((data) => {
        this.steleConfigurations = data.content;
        this.totalSteleConfigurations = data.totalRecords;
      });
  }

  onConfigPageChange(event: { first: number; rows: number }): void {
    const page = event.first / event.rows;
    this.loadSteleConfigurations(page, event.rows);
  }

  onConfigSearch(searchQuery: string): void {
    this.currentSearchTerm = searchQuery;
    this.loadSteleConfigurations(0, this.rows);
  }

  async navigateToEdit(config: SteleConfiguration): Promise<void> {
    await this.router.navigate(['/stele/configurations/edit-config-stele', config.id]);
  }

  onConfigSort(sortEvent: CurrentSort): void {
    this.sortService.handleSort(sortEvent);
    this.loadSteleConfigurations(0, this.rows);
  }

  async navigateToCreate(): Promise<void> {
    await this.router.navigate(['/stele/configurations/create-config-stele']);
  }

  deleteConfig(config: SteleConfiguration): void {
    this.steleAdapter
      .deleteSteleConfiguration(config.id)
      .pipe(take(1))
      .subscribe(() => {
        this.loadSteleConfigurations(0, this.rows);
      });
  }
}

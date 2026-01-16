import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { SteleAdapter } from '../../../stele.adapter';
import { Stele, SteleConfiguration } from '../../../models/stele.model';

import { CurrentSort, Permission } from '@sw-code/urbo-cms-core';
import { Path, SortService, TableColumn, UIModule } from '@sw-code/urbo-cms-ui';
import { take } from 'rxjs/operators';
import { DialogModule } from 'primeng/dialog';
import { FormsModule, NgForm } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { Router } from '@angular/router';

@Component({
  selector: 'lib-stele-dashboard',
  templateUrl: './dashboard.component.html',
  standalone: true,
  imports: [DialogModule, UIModule, FormsModule, SelectModule],
})
export class DashboardComponent implements OnInit {
  @ViewChild('steleForm') steleForm!: NgForm;

  steles: Stele[] = [];
  totalSteles = 0;
  rows = 10;
  currentSearchTerm = '';
  displaySteleDialog = false;
  selectedStele: Stele | null = null;
  formSubmitted = false;

  steleConfigurations: SteleConfiguration[] = [];
  configOptions: { label: string; value: string }[] = [];

  steleBaseCols: Array<TableColumn<Stele & { configurationName?: string }>> = [
    { header: 'ID', field: 'id', type: 'text' },
    { header: 'Name', field: 'name', type: 'text' },
    {
      header: 'Konfiguration',
      field: 'configurationName',
      type: 'text',
    },
  ];

  protected readonly Permission = Permission;
  private readonly STELE_SORTABLE_FIELDS: readonly Path<Stele>[] = [
    'id',
    'name',
    'steleConfigurationId',
  ] as const;

  private readonly steleAdapter = inject(SteleAdapter);
  private readonly sortService = inject(SortService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.loadSteles(0, this.rows);
    this.loadConfigurations();
  }

  loadConfigurations(): void {
    this.steleAdapter
      .getSteleConfigurations(0, 1000)
      .pipe(take(1))
      .subscribe((data) => {
        this.steleConfigurations = data.content;
        this.configOptions = this.steleConfigurations.map((config) => ({
          label: config.name,
          value: config.id,
        }));

        if (this.steles.length > 0) {
          this.steles = this.steles.map((stele) => ({
            ...stele,
            configurationName: this.getConfigurationName(stele.steleConfigurationId),
          }));
        }
      });
  }

  get steleCols() {
    return this.sortService.getColumns(this.steleBaseCols, this.STELE_SORTABLE_FIELDS);
  }

  loadSteles(page: number, rows: number): void {
    if (this.currentSearchTerm) {
      this.loadStelesWithSearch(page, rows);
    } else {
      this.loadStelesWithoutSearch(page, rows);
    }
  }

  private loadStelesWithSearch(page: number, rows: number): void {
    this.steleAdapter
      .searchStele(this.currentSearchTerm, page + 1, rows)
      .pipe(take(1))
      .subscribe((data) => {
        if (this.configOptions.length === 0) {
          this.loadConfigurations();
        }
        this.steles = data.items.map((stele) => ({
          ...stele,
          configurationName: this.getConfigurationName(stele.steleConfigurationId),
        }));
        this.totalSteles = data.total;
      });
  }

  private loadStelesWithoutSearch(page: number, rows: number): void {
    this.steleAdapter
      .getSteles(page, rows)
      .pipe(take(1))
      .subscribe((data) => {
        if (this.configOptions.length === 0) {
          this.loadConfigurations();
          this.processSteleData(data);
        } else {
          this.processSteleData(data);
        }
      });
  }

  onSearch(event: string): void {
    this.currentSearchTerm = event;

    this.loadSteles(0, this.rows);
  }

  private processSteleData(data: { content: Stele[]; totalRecords: number }): void {
    this.steles = data.content.map((stele) => ({
      ...stele,
      configurationName: this.getConfigurationName(stele.steleConfigurationId),
    }));
    this.totalSteles = data.totalRecords;
  }

  getConfigurationName(configId: string): string {
    const config = this.configOptions.find((option) => option.value === configId);
    return config ? config.label : configId;
  }

  onStelePageChange(event: { first: number; rows: number }): void {
    const page = event.first / event.rows;
    this.loadSteles(page, event.rows);
  }

  async navigateToEdit(stele: Stele): Promise<void> {
    await this.router.navigate(['/stele/edit-basic-stele', stele.id]);
  }

  onSteleSort(sortEvent: CurrentSort): void {
    this.sortService.handleSort(sortEvent);
    this.loadSteles(0, this.rows);
  }

  async navigateToCreate(): Promise<void> {
    await this.router.navigateByUrl('/stele/create-basic-stele');
  }

  hideSteleDialog(): void {
    this.displaySteleDialog = false;
    this.formSubmitted = false;
    this.loadSteles(0, this.rows);
  }

  saveStele(): void {
    this.formSubmitted = true;

    if (this.selectedStele && !this.steleForm.invalid) {
      if (this.selectedStele.id && this.selectedStele.id.trim() !== '') {
        this.steleAdapter
          .updateStele(this.selectedStele)
          .pipe(take(1))
          .subscribe(() => {
            this.hideSteleDialog();
          });
      } else {
        const newStele = { ...this.selectedStele };
        const steleWithoutId = {
          name: newStele.name,
          steleConfigurationId: newStele.steleConfigurationId,
          geolocation: newStele.geolocation,
        };

        this.steleAdapter
          .createStele(steleWithoutId)
          .pipe(take(1))
          .subscribe(() => {
            this.hideSteleDialog();
          });
      }
    }
  }

  deleteStele(stele: Stele): void {
    this.steleAdapter
      .deleteStele(stele.id)
      .pipe(take(1))
      .subscribe(() => {
        this.loadSteles(0, this.rows);
      });
  }
}

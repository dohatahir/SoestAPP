import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchReindexNamesResponseDto } from '@sw-code/urbo-cms-backend-api';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { AdminAdapter } from '../../admin.adapter';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { sendTelemetry } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-admin-search-reindex',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    CheckboxModule,
    ToastModule,
    ProgressSpinnerModule,
    UIModule,
  ],
  templateUrl: './search-reindex.component.html',
  providers: [MessageService],
})
export class SearchReindexComponent implements OnInit {
  private readonly adminAdapter = inject(AdminAdapter);
  private readonly messageService = inject(MessageService);

  entityItems: { name: string }[] = [];
  filteredItems: { name: string }[] = [];
  selectedItems: { name: string }[] = [];

  filterTerm = '';

  loading = false;
  reindexing = false;

  ngOnInit(): void {
    // #region agent log
    sendTelemetry({location:'search-reindex.component.ts:43',message:'Component initialized',data:{componentName:'SearchReindexComponent'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'});
    // #endregion
    this.loadEntityNames();
  }

  private loadEntityNames(): void {
    // #region agent log
    sendTelemetry({location:'search-reindex.component.ts:47',message:'loadEntityNames called - fetching search index names',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D,E'});
    // #endregion
    this.loading = true;
    this.adminAdapter.getSeachIndexNames().subscribe({
      next: (response: SearchReindexNamesResponseDto) => {
        // #region agent log
        sendTelemetry({location:'search-reindex.component.ts:51',message:'getSeachIndexNames success',data:{entityCount:response.entityNames?.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D,E'});
        // #endregion
        this.entityItems = response.entityNames.map((name) => ({ name }));
        this.applyFilter();
        this.loading = false;
      },
      error: (error: any) => {
        // #region agent log
        sendTelemetry({location:'search-reindex.component.ts:58',message:'getSeachIndexNames error',data:{status:error?.status,statusText:error?.statusText,url:error?.url,errorMessage:error?.message,errorBody:typeof error?.error === 'string' ? error.error.substring(0,500) : error?.error},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D,E'});
        // #endregion
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Fehler beim Laden',
          detail: 'Die reindizierbaren Entitäten konnten nicht geladen werden.',
        });
      },
    });
  }

  applyFilter(): void {
    const term = this.filterTerm.trim().toLowerCase();
    if (!term) {
      this.filteredItems = [...this.entityItems];
      return;
    }

    this.filteredItems = this.entityItems.filter((item) => item.name.toLowerCase().includes(term));
  }

  onFilterChange(): void {
    this.applyFilter();
  }

  isAllFilteredSelected(): boolean {
    if (!this.filteredItems.length) {
      return false;
    }

    return this.filteredItems.every((item) => this.isRowSelected(item));
  }

  toggleSelectAllFiltered(): void {
    const filteredNames = new Set(this.filteredItems.map((item) => item.name));

    if (this.isAllFilteredSelected()) {
      this.deselectFilteredItems(filteredNames);
    } else {
      this.selectFilteredItems();
    }
  }

  private deselectFilteredItems(filteredNames: Set<string>): void {
    this.selectedItems = this.selectedItems.filter((item) => !filteredNames.has(item.name));
  }

  private selectFilteredItems(): void {
    const itemsToAdd = this.filteredItems.filter((item) => !this.isRowSelected(item));

    this.selectedItems = [...this.selectedItems, ...itemsToAdd];
  }

  toggleRowSelection(item: { name: string }): void {
    if (this.isRowSelected(item)) {
      this.deselectRow(item);
    } else {
      this.selectRow(item);
    }
  }

  private selectRow(item: { name: string }): void {
    if (!this.isRowSelected(item)) {
      this.selectedItems = [...this.selectedItems, item];
    }
  }

  private deselectRow(item: { name: string }): void {
    this.selectedItems = this.selectedItems.filter((selected) => selected.name !== item.name);
  }

  isRowSelected(item: { name: string }): boolean {
    return this.selectedItems.some((selected) => selected.name === item.name);
  }

  reindexSelected(): void {
    if (!this.selectedItems.length) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Keine Entitäten ausgewählt',
        detail: 'Bitte wählen Sie mindestens eine Entität zur Reindizierung aus.',
      });
      return;
    }

    this.reindexing = true;
    const names = this.selectedItems.map((item) => item.name);

    this.adminAdapter.updateSearchIndexByNames(names).subscribe({
      next: () => {
        this.reindexing = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Reindizierung gestartet',
          detail: `Die Reindizierung für ${names.length} Entitäten wurde gestartet.`,
        });
      },
      error: () => {
        this.reindexing = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Reindizierung fehlgeschlagen',
          detail: 'Die Reindizierung konnte nicht gestartet werden. Bitte versuchen Sie es erneut.',
        });
      },
    });
  }

  clearSelection(): void {
    this.selectedItems = [];
  }
}

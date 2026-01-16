import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { SlideFolderResponse } from '@sw-code/urbo-cms-stele-api';
import { UIModule, TableColumn } from '@sw-code/urbo-cms-ui';

@Component({
  selector: 'lib-folder-picker',
  standalone: true,
  imports: [UIModule],
  templateUrl: './folder-picker.component.html',
})
export class FolderPickerComponent {
  @Input() visible = false;
  @Input() availableFolders: SlideFolderResponse[] = [];
  @Input() alreadySelectedIds: string[] = [];
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() picked = new EventEmitter<SlideFolderResponse>();

  router = inject(Router);

  readonly rows = 10;
  readonly lazy = false;
  readonly paginator = true;
  readonly visibleSearch = true;

  readonly columns: Array<TableColumn<SlideFolderResponse>> = [
    { header: 'Name', field: 'name', type: 'text' },
    { header: 'Beschreibung', field: 'description', type: 'text' },
  ];

  get pickableFolders(): SlideFolderResponse[] {
    if (!this.availableFolders.length) return [];
    const selected = new Set(this.alreadySelectedIds || []);
    return this.availableFolders.filter((f) => !selected.has(f.id));
  }

  close(): void {
    this.visible = false;
    this.visibleChange.emit(this.visible);
  }

  add(folder: SlideFolderResponse): void {
    this.picked.emit(folder);
  }
}

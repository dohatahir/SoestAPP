import { Component, inject, OnInit } from '@angular/core';
import { UIModule, Path, TableColumn } from '@sw-code/urbo-cms-ui';
import { Permission } from '@sw-code/urbo-cms-core';
import { take } from 'rxjs';
import {
  CreateSlideFolderRequest,
  SlideFolderResponse,
  UpdateSlideFolderRequest,
} from '@sw-code/urbo-cms-stele-api';
import { SteleAdapter } from '../../stele.adapter';
import { Router } from '@angular/router';

@Component({
  selector: 'lib-slide-folders-dashboard',
  imports: [UIModule],
  templateUrl: './slide-folders-dashboard.component.html',
})
export class SlideFoldersDashboardComponent implements OnInit {
  folders: SlideFolderResponse[] = [];
  total = 0;
  rows = 10;
  currentSearch = '';

  dialogVisible = false;
  editing: SlideFolderResponse | null = null;
  form: { name: string; description: string | null } = { name: '', description: null };

  readonly cols: Array<TableColumn<SlideFolderResponse>> = [
    { header: 'Name', field: 'name', type: 'text', sortable: true },
    { header: 'Beschreibung', field: 'description', type: 'text' },
    { header: 'Slides', field: 'slideCount', type: 'text' },
  ];

  readonly SORTABLE_FIELDS: readonly Path<SlideFolderResponse>[] = ['name'] as const;

  protected readonly Permission = Permission;

  private readonly adapter = inject(SteleAdapter);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.load(0, this.rows);
  }

  onPageChange(e: { first: number; rows: number }) {
    const page = e.first / e.rows;
    this.rows = e.rows;
    this.load(page, e.rows);
  }

  async goToSlides(folder: SlideFolderResponse | null) {
    if (!folder?.id) return;
    await this.router.navigate(['/stele/slides/folders', folder.id]);
  }

  onGlobalFilter = (q: string) => {
    this.currentSearch = q;
    this.load(0, this.rows);
  };

  openCreate() {
    this.editing = null;
    this.form = { name: '', description: null };
    this.dialogVisible = true;
  }

  openEdit(folder: SlideFolderResponse) {
    this.editing = folder;
    this.form = { name: folder.name, description: folder.description ?? null };
    this.dialogVisible = true;
  }

  delete(folder: SlideFolderResponse) {
    this.adapter
      .deleteSlideFolder(folder.id)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.load(0, this.rows);
        },
      });
  }

  save() {
    if (!this.form.name.trim()) {
      return;
    }

    if (this.editing) {
      const payload: UpdateSlideFolderRequest = {
        name: this.form.name.trim(),
        description: this.form.description || undefined,
      };
      this.adapter
        .updateSlideFolder(this.editing.id, payload)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this.dialogVisible = false;
            this.load(0, this.rows);
          },
        });
    } else {
      const payload: CreateSlideFolderRequest = {
        name: this.form.name.trim(),
        description: this.form.description || undefined,
      };
      this.adapter
        .createSlideFolder(payload)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this.dialogVisible = false;
            this.load(0, this.rows);
          },
        });
    }
  }

  private load(page: number, size: number) {
    this.adapter
      .getSlideFolders(page, size, this.currentSearch)
      .pipe(take(1))
      .subscribe((res) => {
        this.folders = res.content;
        this.total = res.totalRecords;
      });
  }
}

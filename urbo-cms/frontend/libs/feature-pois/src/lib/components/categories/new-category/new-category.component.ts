import { Component, EventEmitter, HostListener, Input, Output, inject } from '@angular/core';
import { catchError, take } from 'rxjs';
import { PoiCategory } from '../../../models/poi-categories.model';
import { PoiAdapter } from '../../../poi.adapter';

@Component({
  selector: 'urbo-cms-pois-poi-new-category',
  templateUrl: './new-category.component.html',
  standalone: false,
})
export class NewCategoryComponent {
  @Output() created = new EventEmitter<void>();
  @Output() updated = new EventEmitter<void>();

  @Input() set categoryToEdit(value: PoiCategory | null) {
    this._categoryToEdit = value;
    if (value) {
      this.currentCategory = { ...value };
    } else {
      this.currentCategory = new PoiCategory('');
    }
  }

  get categoryToEdit(): PoiCategory | null {
    return this._categoryToEdit;
  }

  private _categoryToEdit: PoiCategory | null = null;

  currentCategory: PoiCategory = new PoiCategory('');
  displayDialog = false;

  private readonly poiCategoryService = inject(PoiAdapter);

  @HostListener('document:keydown.escape')
  handleEscape() {
    this.resetDialog();
  }

  createOrUpdate() {
    if (this.currentCategory.id) {
      this.updateCategory();
    } else {
      this.createCategory();
    }
  }

  showDialog() {
    this.displayDialog = true;
  }

  hideDialog() {
    this.resetDialog();
  }

  private createCategory() {
    this.poiCategoryService
      .createCategory(this.currentCategory)
      .pipe(
        take(1),
        catchError((err) => err),
      )
      .subscribe(() => {
        this.created.emit();
        this.resetDialog();
      });
  }

  private updateCategory() {
    this.poiCategoryService
      .updateCategory(this.currentCategory)
      .pipe(
        take(1),
        catchError((err) => err),
      )
      .subscribe(() => {
        this.updated.emit();
        this.resetDialog();
      });
  }

  private resetDialog() {
    this.displayDialog = false;
    this.currentCategory = new PoiCategory('');
    this._categoryToEdit = null;
  }
}

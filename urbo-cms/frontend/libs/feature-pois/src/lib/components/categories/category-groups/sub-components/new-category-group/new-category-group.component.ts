import { Component, EventEmitter, HostListener, Input, Output, inject } from '@angular/core';
import { catchError, take } from 'rxjs';
import { PoiGroupCategory } from '../../../../../models/poi-categories.model';
import { PoiAdapter } from '../../../../../poi.adapter';

@Component({
  selector: 'urbo-cms-pois-poi-new-category-group',
  templateUrl: './new-category-group.component.html',
  standalone: false,
})
export class NewCategoryGroupComponent {
  @Output() created = new EventEmitter<void>();
  @Output() updated = new EventEmitter<void>();

  @Input() nextSortOrder?: number;

  @Input() set groupCategoryToEdit(value: PoiGroupCategory | null) {
    this._groupCategoryToEdit = value;
    if (value) {
      this.currentGroupCategory = { ...value };
    } else {
      this.currentGroupCategory = new PoiGroupCategory('');
    }
  }

  get groupCategoryToEdit(): PoiGroupCategory | null {
    return this._groupCategoryToEdit;
  }

  private _groupCategoryToEdit: PoiGroupCategory | null = null;

  currentGroupCategory: PoiGroupCategory = new PoiGroupCategory('');
  displayDialog = false;

  private readonly poiCategoryService = inject(PoiAdapter);

  @HostListener('document:keydown.escape')
  handleEscape() {
    this.resetDialog();
  }

  createOrUpdate() {
    if (this.currentGroupCategory.id) {
      this.updateGroupCategory();
    } else {
      this.createGroupCategory();
    }
  }

  showDialog() {
    this.displayDialog = true;
  }

  hideDialog() {
    this.resetDialog();
  }

  private createGroupCategory() {
    if (this.nextSortOrder) {
      this.currentGroupCategory.sortOrder = this.nextSortOrder;
    }

    this.poiCategoryService
      .createCategoryGroup(this.currentGroupCategory)
      .pipe(
        take(1),
        catchError((err) => err),
      )
      .subscribe(() => {
        this.created.emit();
        this.resetDialog();
      });
  }

  private updateGroupCategory() {
    this.poiCategoryService
      .updateCategoryGroup(this.currentGroupCategory)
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
    this.currentGroupCategory = new PoiGroupCategory('');
    this._groupCategoryToEdit = null;
  }
}

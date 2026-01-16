import { Component, EventEmitter, Output, inject } from '@angular/core';
import { catchError, finalize, take } from 'rxjs';
import { EventCategory } from '../../../models/event-categories.model';
import { EventAdapter } from '../../../event.adapter';

@Component({
  selector: 'urbo-cms-events-event-new-category',
  templateUrl: './new-category.component.html',
  standalone: false,
})
export class NewCategoryComponent {
  private readonly eventCategoryService = inject(EventAdapter);

  @Output() created: EventEmitter<void> = new EventEmitter<void>();
  newCategory: EventCategory = new EventCategory('');
  loading = false;
  displayDialog = false;

  createCategory() {
    this.loading = true;
    this.eventCategoryService
      .createCategory(this.newCategory)
      .pipe(
        take(1),
        catchError((err) => {
          return err;
        }),
        finalize(() => {
          this.loading = false;
          this.displayDialog = false;
        }),
      )
      .subscribe(() => {
        this.created.emit();
        this.newCategory = new EventCategory('');
      });
  }

  showDialog() {
    this.displayDialog = true;
  }
}

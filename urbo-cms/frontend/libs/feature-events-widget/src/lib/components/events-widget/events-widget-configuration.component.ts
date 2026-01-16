import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { EventAdapter, EventCategory } from '@sw-code/urbo-cms-feature-events';
import { take } from 'rxjs';
import { MessageService } from 'primeng/api';
import { MultiSelect } from 'primeng/multiselect';
import { Toast } from 'primeng/toast';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { DatePipe } from '@angular/common';
import { DatePicker } from 'primeng/datepicker';
import { endOfDay, startOfDay } from 'date-fns';

@Component({
  selector: 'urbo-cms-events-widget-configuration',
  templateUrl: './events-widget-configuration.component.html',
  imports: [MultiSelect, Toast, UIModule, DatePipe, DatePicker],
})
export class EventsWidgetConfigurationComponent implements OnInit {
  configForm: FormGroup;
  categories: { label: string; value: string }[] = [];
  startDate: Date | null = null;
  endDate: Date | null = null;

  private readonly CATEGORY_FIELD = 'categoryIds';

  private readonly fb = inject(FormBuilder);
  private readonly eventsAdapter = inject(EventAdapter);
  private readonly messageService = inject(MessageService);
  private readonly dialogRef = inject(DynamicDialogRef);
  private readonly dialogConfig = inject(DynamicDialogConfig);

  constructor() {
    this.configForm = this.fb.group({
      categories: [[]],
      startDate: [null],
      endDate: [null],
    });
  }

  ngOnInit(): void {
    this.initializeFromFilter();
    this.loadData();
  }

  private initializeFromFilter(): void {
    const filter = this.dialogConfig.data?.filter;
    if (!filter) return;

    try {
      const config = JSON.parse(filter);
      this.configForm.patchValue({
        categories: config.categories || [],
        startDate: config.startDate ? new Date(config.startDate) : null,
        endDate: config.endDate ? new Date(config.endDate) : null,
      });
    } catch {
      this.parseMeilisearchFilter(filter);
    }
  }

  private parseMeilisearchFilter(filter: string): void {
    const categories: string[] = [];
    let startDate: Date | null = null;
    let endDate: Date | null = null;

    const categoryRegex = new RegExp(`${this.CATEGORY_FIELD}\\s*=\\s*"([^"]+)"`, 'g');
    let match;
    while ((match = categoryRegex.exec(filter)) !== null) {
      categories.push(match[1]);
    }

    const startDateRegex = /startAtUnix\s*>=\s*(\d+)/;
    const startDateMatch = startDateRegex.exec(filter);
    if (startDateMatch) {
      startDate = new Date(Number.parseInt(startDateMatch[1]) * 1000);
    }

    const endDateRegex = /endAtUnix\s*<=\s*(\d+)/;
    const endDateMatch = endDateRegex.exec(filter);
    if (endDateMatch) {
      endDate = new Date(Number.parseInt(endDateMatch[1]) * 1000);
    }

    this.configForm.patchValue({
      categories,
      startDate,
      endDate,
    });
  }

  private loadData(): void {
    this.loadCategories();
  }

  private loadCategories(): void {
    this.eventsAdapter
      .getCategories()
      .pipe(take(1))
      .subscribe({
        next: (categories: EventCategory[]) => {
          this.categories = categories.map((category) => ({
            label: category.title.de || category.title.en || category.id,
            value: category.id,
          }));

          if (this.configForm.value.categories.length === 0) {
            const allCategoryIds = this.categories.map((cat) => cat.value);
            this.configForm.patchValue({ categories: allCategoryIds });
          }
        },
      });
  }

  testFilter(): void {
    const filterString = this.buildMeilisearchFilter();

    this.eventsAdapter
      .getEvents(1, 5, undefined, undefined, undefined, filterString)
      .pipe(take(1))
      .subscribe({
        next: (result) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Filter-Testergebnis',
            detail: `Mit dem aktuellen Filter wurden ${result.totalRecords} Events gefunden.`,
            life: 5000,
          });
        },
      });
  }

  confirmConfiguration(): void {
    const filterString = this.buildMeilisearchFilter();

    this.messageService.add({
      severity: 'success',
      summary: 'Konfiguration gespeichert',
      detail: 'Die Konfiguration des Event-Widget wurde gespeichert.',
      life: 3000,
    });

    this.dialogRef.close(filterString);
  }

  private buildMeilisearchFilter(): string {
    const formValue = this.configForm.value;
    const filters: string[] = [];

    if (formValue.categories.length > 0) {
      if (formValue.categories.length === 1) {
        filters.push(`${this.CATEGORY_FIELD} = "${formValue.categories[0]}"`);
      } else {
        const categoryFilters = formValue.categories.map(
          (category: string) => `${this.CATEGORY_FIELD} = "${category}"`,
        );
        filters.push(`(${categoryFilters.join(' OR ')})`);
      }
    }

    if (formValue.startDate) {
      const startAtUnix = Math.floor(startOfDay(formValue.startDate).getTime() / 1000);
      filters.push(`startAtUnix >= ${startAtUnix}`);
    }

    if (formValue.endDate) {
      const endAtUnix = Math.floor(endOfDay(formValue.endDate).getTime() / 1000);
      filters.push(`endAtUnix <= ${endAtUnix}`);
    }

    return filters.join(' AND ');
  }

  get selectedCategories(): string[] {
    return this.configForm.get('categories')?.value || [];
  }
}

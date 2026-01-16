import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PoiAdapter, PoiCategory } from '@sw-code/urbo-cms-feature-pois';
import { take } from 'rxjs';
import { MessageService } from 'primeng/api';
import { MultiSelect } from 'primeng/multiselect';
import { Toast } from 'primeng/toast';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
  selector: 'urbo-cms-pois-widget-configuration',
  templateUrl: './pois-widget-configuration.component.html',
  imports: [MultiSelect, Toast, UIModule],
})
export class PoisWidgetConfigurationComponent implements OnInit {
  configForm: FormGroup;
  categories: { label: string; value: string }[] = [];

  private readonly fb = inject(FormBuilder);
  private readonly poisAdapter = inject(PoiAdapter);
  private readonly messageService = inject(MessageService);
  private readonly dialogRef = inject(DynamicDialogRef);
  private readonly dialogConfig = inject(DynamicDialogConfig);

  constructor() {
    this.configForm = this.fb.group({
      categories: [[]],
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
      });
    } catch {
      this.parseMeilisearchFilter(filter);
    }
  }

  private parseMeilisearchFilter(filter: string): void {
    const categories: string[] = [];

    const categoryRegex = /categories\.id\s*=\s*"([^"]+)"/g;
    let match;
    while ((match = categoryRegex.exec(filter)) !== null) {
      categories.push(match[1]);
    }

    this.configForm.patchValue({
      categories,
    });
  }

  private loadData(): void {
    this.loadCategories();
  }

  private loadCategories(): void {
    this.poisAdapter
      .getCategories()
      .pipe(take(1))
      .subscribe({
        next: (categories: PoiCategory[]) => {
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

    this.poisAdapter
      .searchPois(undefined, 1, 5, filterString)
      .pipe(take(1))
      .subscribe({
        next: (result) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Filter-Testergebnis',
            detail: `Mit dem aktuellen Filter wurden ${result.total} POIs gefunden.`,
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
      detail: 'Die Konfiguration des POI-Widget wurde gespeichert.',
      life: 3000,
    });

    this.dialogRef.close(filterString);
  }

  private buildMeilisearchFilter(): string {
    const formValue = this.configForm.value;
    const filters: string[] = [];

    if (formValue.categories.length > 0) {
      if (formValue.categories.length === 1) {
        filters.push(`categories.id = "${formValue.categories[0]}"`);
      } else {
        const categoryFilters = formValue.categories.map(
          (category: string) => `categories.id = "${category}"`,
        );
        filters.push(`(${categoryFilters.join(' OR ')})`);
      }
    }

    return filters.join(' AND ');
  }

  get selectedCategories(): string[] {
    return this.configForm.get('categories')?.value || [];
  }
}

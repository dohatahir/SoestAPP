import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NewsAdapter, NewsCategory } from '@sw-code/urbo-cms-feature-news';
import { take } from 'rxjs';
import { MessageService } from 'primeng/api';
import { MultiSelect } from 'primeng/multiselect';
import { Toast } from 'primeng/toast';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
  selector: 'urbo-cms-news-widget-configuration',
  templateUrl: './news-widget-configuration.component.html',
  imports: [MultiSelect, Toast, UIModule],
})
export class NewsWidgetConfigurationComponent implements OnInit {
  configForm: FormGroup;
  categories: { label: string; value: string }[] = [];
  sources: { label: string; value: string }[] = [];

  private readonly fb = inject(FormBuilder);
  private readonly newsAdapter = inject(NewsAdapter);
  private readonly messageService = inject(MessageService);
  private readonly dialogRef = inject(DynamicDialogRef);
  private readonly dialogConfig = inject(DynamicDialogConfig);

  constructor() {
    this.configForm = this.fb.group({
      categories: [[]],
      sources: [[]],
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
        sources: config.sources || [],
      });
    } catch {
      this.parseMeilisearchFilter(filter);
    }
  }

  private parseMeilisearchFilter(filter: string): void {
    const categories: string[] = [];
    const sources: string[] = [];

    const categoryRegex = /categories\.id\s*=\s*"([^"]+)"/g;
    let match;
    while ((match = categoryRegex.exec(filter)) !== null) {
      categories.push(match[1]);
    }

    const sourceRegex = /source\s*=\s*"([^"]+)"/g;
    while ((match = sourceRegex.exec(filter)) !== null) {
      sources.push(match[1]);
    }

    this.configForm.patchValue({
      categories,
      sources,
    });
  }

  private loadData(): void {
    this.loadCategories();
    this.loadSources();
  }

  private loadCategories(): void {
    this.newsAdapter
      .getCategories()
      .pipe(take(1))
      .subscribe({
        next: (categories: NewsCategory[]) => {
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

  private loadSources(): void {
    this.newsAdapter
      .getAllNewsSources()
      .pipe(take(1))
      .subscribe({
        next: (sources: string[]) => {
          this.sources = sources.map((source) => ({
            label: source,
            value: source,
          }));

          if (this.configForm.value.sources.length === 0) {
            this.configForm.patchValue({ sources: this.sources.map((src) => src.value) });
          }
        },
      });
  }

  testFilter(): void {
    const filterString = this.buildMeilisearchFilter();

    this.newsAdapter
      .getBySearchTerm(undefined, 1, 5, undefined, undefined, filterString)
      .pipe(take(1))
      .subscribe({
        next: (result) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Filter-Testergebnis',
            detail: `Mit dem aktuellen Filter wurden ${result.total} News gefunden.`,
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
      detail: 'Die Konfiguration des News-Widget wurde gespeichert.',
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

    if (formValue.sources.length > 0) {
      if (formValue.sources.length === 1) {
        filters.push(`source = "${formValue.sources[0]}"`);
      } else {
        const sourceFilters = formValue.sources.map((source: string) => `source = "${source}"`);
        filters.push(`(${sourceFilters.join(' OR ')})`);
      }
    }

    return filters.join(' AND ');
  }

  get selectedCategories(): string[] {
    return this.configForm.get('categories')?.value || [];
  }

  get selectedSources(): string[] {
    return this.configForm.get('sources')?.value || [];
  }
}

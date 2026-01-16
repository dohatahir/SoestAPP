import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { News } from '../../../models/news.model';
import { catchError, map, switchMap, take, tap, throwError } from 'rxjs';
import { NewsAdapter } from '../../../news.adapter';
import { NewsCategory } from '../../../models/news-categories.model';
import { ActivatedRoute, Router } from '@angular/router';
import { NEWS_MODULE_CONFIG, NewsModuleConfig } from '../../../../news-module.config';
// Removed sendTelemetry import - using direct fetch for debug logging

@Component({
  selector: 'urbo-cms-news-form',
  templateUrl: './news-form.component.html',
  standalone: false,
})
export class NewsFormComponent implements OnInit {
  newsData?: News;
  newsId: string = '';
  newsForm: FormGroup;
  selectedFile?: File;
  categories: { label: string; value: string }[] = [];
  newsSources: { label: string; value: string }[] = [];
  altDescription = 'Current Image';

  private readonly fb = inject(FormBuilder);
  private readonly newsAdapter = inject(NewsAdapter);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly config = inject<NewsModuleConfig>(NEWS_MODULE_CONFIG);
  private readonly router = inject(Router);

  constructor() {
    this.newsForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(200)]],
      subtitle: ['', Validators.maxLength(400)],
      content: ['', [Validators.required, Validators.maxLength(20000)]],
      source: ['', [Validators.required, Validators.maxLength(200)]],
      link: ['', [Validators.pattern(/^(http|https):\/\/[^ "]+$/), Validators.maxLength(500)]],
      imageUrl: ['', Validators.maxLength(2000)],
      categoryIds: [[], Validators.required],
      authors: ['', Validators.maxLength(100)],
    });
  }

  ngOnInit(): void {
    this.newsId = this.activatedRoute.snapshot.params['id'] ?? '';
    this.loadNewsData();
  }

  loadNewsData() {
    if (this.newsId) {
      this.newsAdapter
        .getDetailNews(this.newsId)
        .pipe(take(1))
        .subscribe((news) => {
          this.newsData = news;
          this.mapNewsToForm(this.newsData);
          // Load categories after news data is loaded to ensure proper category selection
          this.loadCategories();
        });
    } else {
      this.loadCategories();
    }
    this.loadNewsSources();
  }

  loadCategories() {
    this.newsAdapter
      .getCategories()
      .pipe(take(1))
      .subscribe({
        next: (categories) => {
          this.categories = categories.map((category: NewsCategory) => ({
            label: category.title.de ?? '',
            value: category.id,
          }));

          if (this.newsData) {
            const selectedCategoryIds = this.newsData.detailedCategories
              ?.filter((dc) => dc.id && dc.id.trim() !== '') // Filter out empty strings and null/undefined
              .map((dc) => dc.id) || [];
            this.newsForm.patchValue({ categoryIds: selectedCategoryIds });
          }
        },
        error: (error) => {
          // Error handling
        },
      });
  }

  loadNewsSources() {
    this.newsAdapter
      .getAllNewsSources()
      .pipe(take(1))
      .subscribe({
        next: (sources) => {
          this.newsSources = sources.map((source) => ({
            label: source,
            value: source,
          }));

          if (this.newsData) {
            this.newsForm.patchValue({ source: this.newsData.source });
          }
        },
        error: (error) => {
          // Error handling
        },
      });
  }

  mapNewsToForm(news: News) {
    const categoryIds = news.detailedCategories?.map((dc) => dc.id).filter(id => id) ?? []; // Filter out empty strings
    const formValues = {
      title: news.title,
      subtitle: news.subTitle ?? '',
      content: news.content,
      source: news.source,
      link: news.link ?? '',
      imageUrl: news.image?.thumbnail?.filename ?? '',
      categoryIds: categoryIds,
      authors: news.authors || [],
    };
    this.newsForm.patchValue(formValues);
  }

  onFileSelected(file: File) {
    this.selectedFile = file;
  }

  onSubmit(newsForm: FormGroup) {
    if (newsForm.valid) {
      this.patchAuthors();
      if (this.newsId) {
        this.updateNews(newsForm);
      } else if (this.selectedFile) {
        this.uploadFileAndCreateNews(newsForm);
      } else {
        this.createNews(newsForm);
      }
    }
  }

  private patchAuthors() {
    const authors = this.newsForm.value.authors;

    if (typeof authors === 'string') {
      const trimmed = authors.trim();
      this.newsForm.patchValue({ authors: trimmed ? [trimmed] : [] });
    }
  }

  private uploadSelectedFile$(file: File) {
    return this.newsAdapter.uploadFile(file).pipe(
      take(1),
      map((fileName: string) => `${this.config.apiBaseUrl}/files/${fileName}`),
    );
  }

  private withPatchedImageUrl$(newsForm: FormGroup, file: File) {
    return this.uploadSelectedFile$(file).pipe(
      tap((fileUrl) => newsForm.patchValue({ imageUrl: fileUrl })),
    );
  }

  updateNews(newsForm: FormGroup): void {
    let update$;

    if (this.selectedFile) {
      update$ = this.withPatchedImageUrl$(newsForm, this.selectedFile).pipe(
        switchMap(() => {
          return this.newsAdapter.updateNews(this.newsId, newsForm.value);
        }),
      );
    } else {
      update$ = this.newsAdapter.updateNews(this.newsId, newsForm.value);
    }

    update$
      .pipe(
        take(1),
        catchError((error) => {
          console.error('Failed to upload file or update news', error);
          return throwError(() => error);
        }),
      )
      .subscribe({
        next: () => {
          void this.resetFormAndClose();
        },
        error: (error: Error) => {
          console.error('Failed to update news', error);
        },
      });
  }

  uploadFileAndCreateNews(newsForm: FormGroup): void {
    if (!this.selectedFile) {
      console.error('No file selected for upload');
      return;
    }

    this.withPatchedImageUrl$(newsForm, this.selectedFile)
      .pipe(
        switchMap(() => {
          return this.newsAdapter.createNews(newsForm.value);
        }),
        take(1),
        catchError((error) => {
          console.error('Failed to upload file or form news', error);
          return throwError(() => error);
        }),
      )
      .subscribe({
        next: () => {
          void this.resetFormAndClose();
        },
        error: (error: Error) => {
          console.error('Failed to form news', error);
        },
      });
  }

  createNews(newsForm: FormGroup): void {
    this.newsAdapter
      .createNews(newsForm.value)
      .pipe(take(1))
      .subscribe({
        next: () => {
          void this.resetFormAndClose();
        },
        error: (error: Error) => {
          console.error('Failed to create news', error);
        },
      });
  }

  async resetFormAndClose() {
    this.selectedFile = undefined;
    await this.router.navigate(['news']);
  }
}

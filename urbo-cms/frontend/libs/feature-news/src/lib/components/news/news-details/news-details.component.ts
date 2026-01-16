import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { take } from 'rxjs';
import { News } from '../../../models/news.model';
import { NewsAdapter } from '../../../news.adapter';
import { Permission } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-news-details',
  styleUrl: 'news-details.component.scss',
  templateUrl: './news-details.component.html',
  standalone: false,
})
export class NewsDetailsComponent implements OnInit {
  news?: News;
  altDescription = '';

  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly newsAdapter = inject(NewsAdapter);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly router = inject(Router);

  ngOnInit() {
    this.loadDetailsNews();
  }

  loadDetailsNews() {
    this.newsAdapter
      .getDetailNews(this.activatedRoute.snapshot.params['id'])
      .pipe(take(1))
      .subscribe((news: News) => {
        this.news = news;
        this.altDescription = this.news.image?.description ?? '';
      });
  }

  async navigateToEdit() {
    await this.router.navigate(['/news/edit', this.news?.id]);
  }

  confirmDelete() {
    this.confirmationService.confirm({
      message: 'Bist du sicher, dass du diese News löschen möchtest?',
      accept: () => {
        this.deleteNews();
      },
      rejectLabel: 'Nein',
      acceptLabel: 'Ja',
    });
  }

  deleteNews() {
    if (this.news) {
      this.newsAdapter
        .deleteNews(this.news.id)
        .pipe(take(1))
        .subscribe({
          next: () => {
            void this.router.navigate(['/news-list']);
          },
        });
    }
  }

  protected readonly Permission = Permission;

  highlightNews($event: { highlight: boolean; id: string }) {
    if (this.news) {
      this.newsAdapter
        .updateNewsHighlightStatus($event.id, $event.highlight)
        .pipe(take(1))
        .subscribe({
          next: (updatedNews) => {
            this.news = updatedNews;
          },
          error: (err) => console.error('Failed to update news highlight:', err),
        });
    }
  }
}

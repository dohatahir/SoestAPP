import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { CategoryApiClient, CategoryType, NewsApiClient } from '@sw-code/urbo-backend-api';
import {
  NewsApiClient as NewsSearchApiClient,
  NewsDto,
  SearchRequestDto,
} from '@sw-code/urbo-search-api';
import { NewsMapper } from './news.mapper';
import { News, NewsAdapter, NewsCategory, NewsFeedItem } from '@sw-code/urbo-feature-news';

@Injectable()
export class DefaultNewsAdapter implements NewsAdapter {
  private readonly newsApiClient = inject(NewsApiClient);
  private readonly newsSearchApiClient = inject(NewsSearchApiClient);
  private readonly categoryApiClient = inject(CategoryApiClient);
  private readonly newsMapper = inject(NewsMapper);

  getFeed(): Observable<NewsFeedItem[]> {
    return this.newsSearchApiClient
      .indexesNewsSearchPost({ q: undefined, page: 1, hitsPerPage: 2000 })
      .pipe(
        take(1),
        map((response) =>
          this.newsMapper.mapToFeedItemArray(
            (response.hits ?? []).map((hit) => ({ ...hit, editable: false }) as NewsDto),
          ),
        ),
      );
  }

  getSources(): Observable<string[]> {
    return this.newsApiClient.v1NewsSourcesGet().pipe(take(1));
  }

  getPaginatedFeed(page: number): Observable<{ content: NewsFeedItem[]; totalRecords: number }> {
    const pageSize = 10;
    const apiPage = page + 1;
    return this.newsSearchApiClient
      .indexesNewsSearchPost({ q: undefined, page: apiPage, hitsPerPage: pageSize })
      .pipe(
        take(1),
        map((response) => {
          const items = this.newsMapper.mapToFeedItemArray(
            (response.hits ?? []).map((hit) => ({ ...hit, editable: false }) as NewsDto),
          );
          return { content: items, totalRecords: response.totalHits ?? 0 };
        }),
      );
  }

  getHighlightedPaginatedFeed(
    page: number,
  ): Observable<{ content: NewsFeedItem[]; totalRecords: number }> {
    const apiPage = page + 1;
    const req: SearchRequestDto = {
      q: undefined,
      page: apiPage,
      hitsPerPage: 10,
      sort: ['date:desc'],
      filter: 'highlight = true',
    };
    return this.newsSearchApiClient.indexesNewsSearchPost(req).pipe(
      take(1),
      map((res) => ({
        content: this.newsMapper.mapToFeedItemArray(
          (res.hits ?? []).map((h) => ({ ...h, editable: false }) as NewsDto),
        ),
        totalRecords: res.totalHits ?? 0,
      })),
    );
  }

  getPaginatedFilteredFeed(
    page: number,
    newsCategoryIds: string[],
    newsSources: string[],
    excludedNews: string[],
  ): Observable<{ content: NewsFeedItem[]; totalRecords: number }> {
    const pageSize = 10;
    const apiPage = page + 1;
    const filterStr = this.buildFilter(newsCategoryIds, newsSources, excludedNews);
    const req: SearchRequestDto = {
      q: undefined,
      page: apiPage,
      hitsPerPage: pageSize,
      sort: ['date:desc'],
      filter: filterStr,
    };
    return this.newsSearchApiClient.indexesNewsSearchPost(req).pipe(
      take(1),
      map((response) => {
        return {
          content: this.newsMapper.mapToFeedItemArray(
            (response.hits ?? []).map((hit) => ({ ...hit, editable: false }) as NewsDto),
          ),
          totalRecords: response.totalHits ?? 0,
        };
      }),
    );
  }

  getById(id: string): Observable<News> {
    return this.newsApiClient.v1NewsIdGet(id).pipe(
      take(1),
      map((response) => this.newsMapper.mapToModel(response)),
    );
  }

  getCategories(): Observable<NewsCategory[]> {
    return this.categoryApiClient.v1CategoriesGet(CategoryType.News).pipe(
      take(1),
      map((response) => this.newsMapper.mapToCategories(response)),
    );
  }

  getBySearchRequest(
    searchRequest: SearchRequestDto,
  ): Observable<{ total: number; items: NewsFeedItem[] }> {
    return this.newsSearchApiClient.indexesNewsSearchPost(searchRequest).pipe(
      take(1),
      map((response) => {
        const normalizedHits = (response.hits ?? []).map((hit: NewsDto) => ({
          ...hit,
          editable: false,
        }));

        const items = this.newsMapper.mapToFeedItemArray(normalizedHits);
        const total = response.totalHits ?? 0;

        return { items, total };
      }),
    );
  }

  private buildFilter(
    categoryIds?: string[],
    sources?: string[],
    excludedNews?: string[],
  ): string | undefined {
    const parts: string[] = [];

    if (categoryIds?.length) {
      const categoryConditions = categoryIds
        .filter((id) => id.trim() !== '')
        .map((id) => `categories.id = '${sanitizeValue(id)}'`)
        .join(' OR ');
      parts.push(`(${categoryConditions})`);
    }

    if (sources?.length) {
      const sourceConditions = sources
        .filter((s) => s.trim() !== '')
        .map((s) => `source = '${sanitizeValue(s)}'`)
        .join(' OR ');
      parts.push(`(${sourceConditions})`);
    }

    if (excludedNews?.length) {
      const exclusionConditions = excludedNews
        .filter((id) => id.trim() !== '')
        .map((id) => `id != '${sanitizeValue(id)}'`)
        .join(' AND ');
      parts.push(exclusionConditions);
    }

    const result = parts.length ? parts.join(' AND ') : undefined;
    return result;
  }
}

const sanitizeValue = (value?: string): string => value?.replace(/['"\\]/g, '\\$&') ?? '';

import { Observable } from 'rxjs';
import { NewsFeedItem } from './models/news-feed-item.model';
import { News } from './models/news.model';
import { NewsCategory } from './interface/news-category.interface';

export abstract class NewsAdapter {
  abstract getFeed(): Observable<NewsFeedItem[]>;

  abstract getSources(): Observable<string[]>;

  abstract getPaginatedFeed(
    page: number,
  ): Observable<{ content: NewsFeedItem[]; totalRecords: number }>;

  abstract getHighlightedPaginatedFeed(
    page: number,
  ): Observable<{ content: NewsFeedItem[]; totalRecords: number }>;

  abstract getPaginatedFilteredFeed(
    page: number,
    newsCategoryIds: string[],
    newsSources: string[],
    excludedNews: string[],
  ): Observable<{ content: NewsFeedItem[]; totalRecords: number }>;

  abstract getById(id: string): Observable<News>;

  abstract getCategories(): Observable<NewsCategory[]>;

  abstract getBySearchRequest(searchRequest: {
    q?: string;
    hitsPerPage?: number;
    page?: number;
    filter?: string;
    sort?: Array<string>;
  }): Observable<{ total: number; items: NewsFeedItem[] }>;
}

import { FeedItemLayoutType, Image, ModuleCategory, ModuleInfo } from '@sw-code/urbo-core';
import { NewsFeedItem } from '../../models/news-feed-item.model';
import { NewsForYouCardComponent } from '../../components/news-for-you-card/news-for-you-card.component';

export const createNewsModuleInfo: ModuleInfo = {
  id: 'news',
  name: 'News',
  category: ModuleCategory.main,
  icon: 'campaign',
  baseRoutingPath: '/news',
  defaultVisibility: true,
  settingsPageAvailable: false,
  isAboutAppItself: false,
  relevancy: 0.5,
  forYouRelevant: false,
  showInCategoriesPage: false,
  orderInCategory: 1,
};

export const createNewsFeedItem = (overrides?: Partial<NewsFeedItem>): NewsFeedItem => ({
  id: 'default-id',
  moduleId: 'news',
  description: '',
  moduleName: 'feature_news.module_name_singular',
  pluralModuleName: 'feature_news.module_name',
  baseRoutePath: 'news',
  icon: 'campaign',
  title: 'default title',
  creationDate: new Date('2023-10-20T08:00:00Z'),
  image: createImage(),
  cardComponent: NewsForYouCardComponent,
  forYouComponent: NewsForYouCardComponent,
  relevancy: 0,
  layoutType: FeedItemLayoutType.card,
  ...overrides,
});

export const createImage = (overrides?: Partial<Image>): Image => ({
  description: 'default-image-description',
  imageSource: 'default-image.jpg',
  thumbnail: {
    filename: 'default-file.jpg',
    width: 100,
    height: 100,
  },
  highRes: {
    filename: 'default-file.jpg',
    width: 100,
    height: 100,
  },
  ...overrides,
});

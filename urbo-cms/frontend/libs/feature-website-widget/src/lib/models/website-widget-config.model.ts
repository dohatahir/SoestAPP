import { MediaResponse } from '@sw-code/urbo-cms-stele-api';

export interface WebsiteWidgetConfig {
  title: string;
  url: string;
  image?: MediaResponse | null;
}

import { IconColor, IconType } from '@sw-code/urbo-ui';

export interface NewsConfig {
  showTruncatedDescription?: boolean;
  iconConfig?: {
    name?: string;
    color?: IconColor;
    type?: IconType;
  };
}

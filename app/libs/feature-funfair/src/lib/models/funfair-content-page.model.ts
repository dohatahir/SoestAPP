export type FunfairContent = { [key: string]: FunfairContentPage };

export interface FunfairContentPage {
  title: string;
  subtitle?: string;
  route: string;
  icon: string;
  content: FunfairContentPageLink[];
}

export interface FunfairContentPageLink {
  title: string;
  description: string;
  featureId?: number;
  category?: string;
  linkUrl?: string;
  downloadUrl?: string;
}

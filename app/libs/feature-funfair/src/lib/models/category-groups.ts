import { CustomButtonColorScheme } from '@sw-code/urbo-ui';

export class Category {
  name: string;
  nameEN: string;
  nameKey: string;
  icon: string;
  iconColor: 'red' | 'orange' | 'green' | 'blue' | 'main' | 'default';
  buttonColorType: CustomButtonColorScheme = CustomButtonColorScheme.strong;

  constructor(
    name: string,
    nameEN: string,
    icon: string,
    iconColor: 'red' | 'orange' | 'green' | 'blue' | 'main' | 'default',
    nameKey: string,
    public sourceCategories: string[] = [],
    buttonColorType: CustomButtonColorScheme = CustomButtonColorScheme.strong,
  ) {
    this.name = name;
    this.nameEN = nameEN;
    this.icon = icon;
    this.iconColor = iconColor;
    this.buttonColorType = buttonColorType;
    this.nameKey = nameKey;
  }
}

export class CategoryGroup {
  title: string;
  titleEN: string;
  titleKey: string;
  categories: Category[];
  icon: string;
  iconColor: 'red' | 'orange' | 'green' | 'blue' | 'main' | 'default';

  constructor(
    title: string,
    titleEN: string,
    categories: Category[],
    titleKey: string,
    icon: string,
    iconColor: 'red' | 'orange' | 'green' | 'blue' | 'main' | 'default',
  ) {
    this.title = title;
    this.titleEN = titleEN;
    this.categories = categories;
    this.titleKey = titleKey;
    this.icon = icon;
    this.iconColor = iconColor;
  }
}

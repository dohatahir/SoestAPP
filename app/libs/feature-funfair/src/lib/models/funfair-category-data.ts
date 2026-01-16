import { CustomButtonColorScheme } from '@sw-code/urbo-ui';
import { Category, CategoryGroup } from './category-groups';

export const categoryGroups: CategoryGroup[] = [
  new CategoryGroup(
    'Attraktionen',
    'Attractions',
    [
      new Category(
        'Karussells',
        'Carousels',
        'urbo_attractions',
        'red',
        'feature_funfair.map.category_list.categories.rides',
        ['Karussells'],
        CustomButtonColorScheme.strong,
      ),
      new Category(
        'Aktionen',
        'Activities',
        'urbo_local_activity',
        'red',
        'feature_funfair.map.category_list.categories.activities',
        ['Aktionen'],
        CustomButtonColorScheme.strong,
      ),
      new Category(
        'Weihnachtsbaum',
        'Christmas Tree',
        'urbo_park',
        'red',
        'feature_funfair.map.category_list.categories.christmas_tree',
        ['Weihnachtsbaum'],
        CustomButtonColorScheme.strong,
      ),
    ],
    'feature_funfair.map.category_list.groups.attractions',
    'attractions',
    'red',
  ),
  new CategoryGroup(
    'Verkäufer',
    'Sellers',
    [
      new Category(
        'Verkaufshütten',
        'Sales stands',
        'urbo_storefront',
        'green',
        'feature_funfair.map.category_list.categories.sales_stand',
        ['Verkaufshütten'],
        CustomButtonColorScheme.strong,
      ),
    ],
    'feature_funfair.map.category_list.groups.funfair_stalls',
    ' storefront ',
    'green',
  ),
  new CategoryGroup(
    'Speisen und Getränke',
    'Food and drinks',
    [
      new Category(
        'Imbiss',
        'Snack bar',
        'urbo_restaurant',
        'orange',
        'feature_funfair.map.category_list.categories.snack',
        ['Imbiss'],
        CustomButtonColorScheme.strong,
      ),
      new Category(
        'Ausschank',
        'Bar',
        'urbo_liquor',
        'orange',
        'feature_funfair.map.category_list.categories.confectionery',
        ['Ausschank'],
        CustomButtonColorScheme.strong,
      ),
    ],
    'feature_funfair.map.category_list.groups.food_and_drinks',
    'restaurant',
    'orange',
  ),
  new CategoryGroup(
    'Versorgung',
    'Supply',
    [
      new Category(
        'WC',
        'Toilet',
        'urbo_wc',
        'blue',
        'feature_funfair.map.category_list.categories.toilet',
        ['WC'],
        CustomButtonColorScheme.strong,
      ),
    ],
    'feature_funfair.map.category_list.groups.supply',
    'wc',
    'blue',
  ),
];

export interface ActionBarItem {
  icon: string;
  label: string;
  onClick?: () => unknown;
  selected?: boolean;
  isVisible?: boolean | (() => boolean);
  linkUrl?: string;
}

import { WidgetGeometry } from './stele.model';

export class Widget {
  constructor(
    public readonly id: string,
    public readonly order: number,
    public readonly geometry: WidgetGeometry,
    public readonly type: string,
    public readonly columnIndex: number,
    public readonly rowIndex: number,
  ) {}

  get width(): number {
    return dimensionsForType(this.geometry).width;
  }

  get height(): number {
    return dimensionsForType(this.geometry).height;
  }
}

export interface WidgetDimensions {
  width: number;
  height: number;
}

export function dimensionsForType(type: WidgetGeometry): WidgetDimensions {
  switch (type) {
    case 'LANDSCAPE':
      return { width: 2, height: 1 };
    case 'PORTRAIT':
      return { width: 1, height: 2 };
    case 'LARGE_SQUARE':
      return { width: 2, height: 2 };
    case 'SQUARE':
    default:
      return { width: 1, height: 1 };
  }
}

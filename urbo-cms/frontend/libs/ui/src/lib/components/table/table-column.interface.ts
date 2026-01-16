export interface TableColumn<T extends object> {
  field: Path<T>;
  header: string;
  sortable?: boolean;
  width?: string;
  type?: string;
}

export type Path<T, Prev extends string = '', Depth extends 0[] = []> = Depth['length'] extends 3
  ? never
  : {
      [K in keyof T & string]: NonNullable<T[K]> extends object
        ?
            | (Prev extends '' ? K : `${Prev}.${K}`)
            | Path<NonNullable<T[K]>, Prev extends '' ? K : `${Prev}.${K}`, [...Depth, 0]>
        : Prev extends ''
          ? K
          : `${Prev}.${K}`;
    }[keyof T & string];

export type SortDirection = 'asc' | 'desc';

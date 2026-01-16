import { Injectable } from '@angular/core';
import { Path, TableColumn } from '../../components/table/table-column.interface';
import { CurrentSort } from '@sw-code/urbo-cms-core';

@Injectable()
export class SortService {
  getColumns<T extends object>(
    baseCols: ReadonlyArray<TableColumn<T>>,
    sortableFields: readonly Path<T>[] | ((field: Path<T>) => boolean),
  ): TableColumn<T>[] {
    return baseCols.map((col) => ({
      ...col,
      sortable:
        typeof sortableFields === 'function'
          ? sortableFields(col.field)
          : sortableFields.includes(col.field),
    }));
  }

  handleSort(sortData: CurrentSort): CurrentSort {
    if (!sortData.field) {
      throw new Error('Invalid sort event: field is required');
    }
    if (!sortData.order || !['asc', 'desc'].includes(sortData.order)) {
      throw new Error('Invalid sort event: order must be asc or desc');
    }
    return { field: sortData.field, order: sortData.order };
  }
}

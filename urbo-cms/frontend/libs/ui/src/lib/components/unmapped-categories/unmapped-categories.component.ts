import { Component, Input } from '@angular/core';
import { GroupedSourceCategory } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-ui-unmapped-categories',
  templateUrl: './unmapped-categories.component.html',
  styleUrls: ['./unmapped-categories.component.scss'],
  standalone: false,
})
export class UnmappedCategoriesComponent {
  @Input() unmappedSourceCategories!: GroupedSourceCategory[];
}

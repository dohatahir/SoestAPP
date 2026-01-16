import { Component, Input } from '@angular/core';
import { CitizenServiceMenuSkeletonComponent } from '../citizen-service-menu-skeleton/citizen-service-menu-skeleton.component';
import { CitizenService } from '../../models/citizen-service.model';
import { CustomHorizontalButtonComponent } from '@sw-code/urbo-ui';

@Component({
  selector: 'lib-service-list',
  templateUrl: './service-list.component.html',
  styleUrl: './service-list.component.scss',
  imports: [CitizenServiceMenuSkeletonComponent, CustomHorizontalButtonComponent],
})
export class ServiceListComponent {
  @Input({ required: true }) services: CitizenService[] = [];
  @Input({ required: true }) loading = false;
}

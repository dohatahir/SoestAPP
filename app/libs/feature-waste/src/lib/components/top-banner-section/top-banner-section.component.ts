import { Component, Input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { ComponentType } from '@angular/cdk/portal';

@Component({
  selector: 'lib-top-banner-section',
  templateUrl: './top-banner-section.component.html',
  standalone: true,
  imports: [NgComponentOutlet],
})
export class TopBannerSectionComponent {
  @Input() component!: ComponentType<unknown>;
}

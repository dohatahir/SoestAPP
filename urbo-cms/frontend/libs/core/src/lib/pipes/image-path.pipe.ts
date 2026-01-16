import { Injectable, Pipe, PipeTransform, inject } from '@angular/core';
import { CORE_MODULE_CONFIG, CoreModuleConfig } from '../core-module.config';

@Pipe({
  name: 'imagePath',
  standalone: false,
})
@Injectable({ providedIn: 'root' })
export class ImagePathPipe implements PipeTransform {
  private readonly config = inject<CoreModuleConfig>(CORE_MODULE_CONFIG);

  transform(imagePath: string) {
    return `${this.config.apiBaseUrl}/files/${imagePath}`;
  }
}

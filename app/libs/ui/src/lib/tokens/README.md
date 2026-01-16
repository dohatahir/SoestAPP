# Component Customization

This directory contains injection tokens that allow consumers to customize the components used in the UI library.

## Available Tokens

- `CONDENSED_HEADER_LAYOUT_COMPONENT`: Used to customize the condensed header layout component used across the application.

## How to Use

To provide your own implementation of a component, you can use the Angular dependency injection system to override the default implementation:

```typescript
import { NgModule } from '@angular/core';
import { CONDENSED_HEADER_LAYOUT_COMPONENT } from '@sw-code/urbo-ui';
import { CustomCondensedHeaderLayoutComponent } from './custom-condensed-header-layout.component';

@NgModule({
  declarations: [CustomCondensedHeaderLayoutComponent],
  providers: [
    {
      provide: CONDENSED_HEADER_LAYOUT_COMPONENT,
      useValue: CustomCondensedHeaderLayoutComponent,
    },
  ],
})
export class AppModule {}
```

Your custom component must implement the same interface as the original component:

```typescript
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-custom-condensed-header-layout',
  templateUrl: './custom-condensed-header-layout.component.html',
  styleUrls: ['./custom-condensed-header-layout.component.scss'],
})
export class CustomCondensedHeaderLayoutComponent {
  @Input() useMaximumBackground = false;
  @Input() pageTitle = '';
  @Input() showBackButton = true;
  @Input() settingsPageRoute = '';
  @Input() showSettingsButton = false;
  @Input() useContentFont = false;
  @Input() removeEdgeSpacing = false;
  @Input() titleLang = '';
  @Input() scrollableY = true;
  @Output() backButtonClick = new EventEmitter<void>();
  @Output() settingsMenu: EventEmitter<void> = new EventEmitter<void>();

  // Implement all required methods and properties
}
```

## Notes

- The default implementation is `CondensedHeaderLayoutComponent`.
- Make sure your custom component handles all the properties and functionality of the default component.

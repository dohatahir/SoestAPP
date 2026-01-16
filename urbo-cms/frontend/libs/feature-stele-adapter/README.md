# Feature Stele Adapter

This library provides the implementation of the Stele adapter for the Urbo CMS.

## Usage

```typescript
import { DefaultSteleAdapter } from '@sw-code/urbo-cms-feature-stele-adapter';

@NgModule({
  providers: [
    {
      provide: SteleAdapter,
      useClass: DefaultSteleAdapter,
    },
  ],
})
export class AppModule {}
```

# Feature Stele

This library provides the Stele feature module for the Urbo CMS.

## Usage

```typescript
import { FeatureSteleModule } from '@sw-code/urbo-cms-feature-stele';

@NgModule({
  imports: [
    FeatureSteleModule.forRoot({
      apiBaseUrl: 'https://api.example.com',
    }),
  ],
})
export class AppModule {}
```

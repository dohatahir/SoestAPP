```mermaid
classDiagram
    class Stele {
        name: String
        geolocation : GeoLocation
    }

    class SteleConfiguration {
        name : String
        ticker: TickerConfiguration
    }

    class TickerConfiguration {
      enabled: Boolean
      filter: String   
    }

    class GeoLocation {
        latitude: Double
        longitude: Double
    }

    class Widget {
        geometry : WidgetGeometry
        position : Int
        type : String
        filter: String
    }

    class WidgetGeometry {
        <<enumeration>>
        Landscape
        Portrait
        Square
    }

    class Screensaver {
         slideDuration: Duration
    }

    class ScreenSaverSlide {
        url: String
        mediaFile: Media
    }

    class Media {
      type: MimeType
      filename: String
    }



    Screensaver "1" --> "0..*" ScreenSaverSlide
    SteleConfiguration "1" --> "0..*" Widget
    SteleConfiguration "1" --> "1" Screensaver
    Stele "0..*" --> "1" SteleConfiguration
```